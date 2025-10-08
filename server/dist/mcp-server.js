import express from 'express';
import { tools } from './server.js';
import 'dotenv/config';
// Enhanced logging setup
class Logger {
    static log(level, message, meta) {
        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            level,
            message,
            ...meta,
            environment: process.env.NODE_ENV || 'development'
        };
        if (level === 'ERROR') {
            console.error(JSON.stringify(logEntry));
        }
        else {
            console.log(JSON.stringify(logEntry));
        }
    }
    static info(message, meta) {
        this.log('INFO', message, meta);
    }
    static error(message, meta) {
        this.log('ERROR', message, meta);
    }
    static debug(message, meta) {
        if (process.env.NODE_ENV !== 'production') {
            this.log('DEBUG', message, meta);
        }
    }
}
// Create express app
const app = express();
const PORT = process.env.PORT || 2091;
// Enhanced middleware including request logging
app.use((req, res, next) => {
    const startTime = Date.now();
    Logger.info(`Incoming ${req.method} request`, {
        url: req.url,
        headers: {
            'user-agent': req.get('User-Agent'),
            'content-type': req.get('Content-Type')
        }
    });
    // Log response when finished
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        Logger.info(`Response sent`, {
            url: req.url,
            statusCode: res.statusCode,
            duration_ms: duration
        });
    });
    next();
});
app.use(express.json({ limit: '10mb' }));
// Authentication middleware for MCP endpoints
const authenticateMCP = (req, res, next) => {
    // In production, you'd want to validate a proper authentication token
    // For now, we're implementing a basic token check
    const authHeader = req.headers.authorization;
    if (process.env.MCP_AUTH_TOKEN) {
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            Logger.error('Authentication failed: Missing or invalid authorization header', {
                url: req.url,
                method: req.method
            });
            return res.status(401).json({
                error: 'Missing or invalid authorization header'
            });
        }
        const token = authHeader.substring(7); // Remove 'Bearer ' prefix
        if (token !== process.env.MCP_AUTH_TOKEN) {
            Logger.error('Authentication failed: Invalid authentication token', {
                url: req.url,
                method: req.method
            });
            return res.status(401).json({
                error: 'Invalid authentication token'
            });
        }
        Logger.info('Authentication successful', {
            url: req.url,
            method: req.method
        });
    }
    next();
};
// Enable CORS for ChatGPT to communicate with the server
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', 'https://chat.openai.com');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    }
    else {
        next();
    }
});
// Health check endpoint
app.get('/', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'AstroFlow MCP Server is running',
        version: '0.1.0',
        tools: Object.keys(tools)
    });
});
// Main MCP endpoint - follows MCP specification for tool execution
app.post('/mcp', authenticateMCP, async (req, res) => {
    const call_id = req.body.call_id || 'unknown';
    const method = req.body.method;
    try {
        Logger.info('MCP request received', {
            call_id,
            method,
            params: req.body.params
        });
        // Validate request structure
        if (!method) {
            Logger.error('MCP request missing method', { call_id });
            return res.status(400).json({
                error: 'Missing method in request body'
            });
        }
        // Find the requested tool function
        const toolFunction = tools[method];
        if (!toolFunction) {
            Logger.error('MCP request for unknown method', {
                call_id,
                method,
                available: Object.keys(tools)
            });
            return res.status(404).json({
                error: `Unknown method: ${method}`,
                available: Object.keys(tools),
                call_id
            });
        }
        // Execute the tool function with the provided parameters
        const result = await toolFunction(req.body.params);
        Logger.info('MCP request completed successfully', {
            call_id,
            method
        });
        // Send back the result following MCP response format
        res.status(200).json({
            result,
            method,
            call_id
        });
    }
    catch (error) {
        Logger.error('MCP request failed', {
            call_id,
            method,
            error: error.message,
            stack: error.stack
        });
        res.status(500).json({
            error: 'Internal server error',
            message: error instanceof Error ? error.message : 'Unknown error',
            call_id
        });
    }
});
// Tool discovery endpoint - provides metadata about available tools
app.get('/tools', (req, res) => {
    // Define the schema for each tool
    const toolSchemas = {
        get_daily_horoscope: {
            title: "Horóscopo do dia",
            description: "Gera a leitura diária de um signo",
            inputSchema: {
                type: "object",
                additionalProperties: false,
                properties: {
                    sign: { type: "string" },
                    locale: { type: "string", default: "pt-BR" },
                    style: { type: "string", enum: ["mistico", "cetico"], default: "mistico" }
                },
                required: ["sign"]
            },
            _meta: {
                "openai/outputTemplate": "ui://widget/horoscope-card.html",
                "openai/toolInvocation/invoking": "Lendo os astros…",
                "openai/toolInvocation/invoked": "Pronto!"
            }
        },
        get_compatibility: {
            title: "Compatibilidade entre signos",
            description: "Calcula a compatibilidade entre dois signos",
            inputSchema: {
                type: "object",
                additionalProperties: false,
                properties: {
                    signA: { type: "string" },
                    signB: { type: "string" },
                    locale: { type: "string", default: "pt-BR" }
                },
                required: ["signA", "signB"]
            },
            _meta: {
                "openai/outputTemplate": "ui://widget/compatibility-card.html",
                "openai/toolInvocation/invoking": "Analisando compatibilidade…",
                "openai/toolInvocation/invoked": "Resultado pronto!"
            }
        }
    };
    res.status(200).json({
        tools: Object.keys(tools).map(toolName => ({
            name: toolName,
            ...toolSchemas[toolName] || {
                description: `${toolName.replace(/_/g, ' ')} tool`,
                inputSchema: {}
            }
        }))
    });
});
// Specific endpoints for each tool (optional, for testing and debugging)
app.post('/tools/get_daily_horoscope', async (req, res) => {
    try {
        const result = await tools.get_daily_horoscope(req.body);
        res.status(200).json(result);
    }
    catch (error) {
        console.error('[TOOL ERROR] get_daily_horoscope:', error);
        res.status(500).json({
            error: error.message
        });
    }
});
app.post('/tools/get_compatibility', async (req, res) => {
    try {
        const result = await tools.get_compatibility(req.body);
        res.status(200).json(result);
    }
    catch (error) {
        console.error('[TOOL ERROR] get_compatibility:', error);
        res.status(500).json({
            error: error.message
        });
    }
});
// Specific endpoints for each tool (optional, for testing and debugging)
app.post('/tools/get_daily_horoscope', async (req, res) => {
    try {
        const result = await tools.get_daily_horoscope(req.body);
        res.status(200).json(result);
    }
    catch (error) {
        Logger.error('Tool error in get_daily_horoscope:', {
            error: error.message,
            stack: error.stack,
            params: req.body
        });
        res.status(500).json({
            error: error.message
        });
    }
});
app.post('/tools/get_compatibility', async (req, res) => {
    try {
        const result = await tools.get_compatibility(req.body);
        res.status(200).json(result);
    }
    catch (error) {
        Logger.error('Tool error in get_compatibility:', {
            error: error.message,
            stack: error.stack,
            params: req.body
        });
        res.status(500).json({
            error: error.message
        });
    }
});
// Error handling middleware
app.use((error, req, res, next) => {
    Logger.error('Unhandled error in middleware:', {
        error: error.message,
        stack: error.stack,
        url: req.url,
        method: req.method
    });
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'production' ? 'Internal server error' : error.message
    });
});
// Handle 404 for undefined routes
app.use((req, res, next) => {
    Logger.info('Route not found', {
        url: req.url,
        method: req.method
    });
    res.status(404).json({
        error: 'Route not found'
    });
});
// Start the server
const server = app.listen(PORT, () => {
    console.log(`🚀 AstroFlow MCP Server running on port ${PORT}`);
    console.log(`📡 MCP endpoint available at: http://localhost:${PORT}/mcp`);
    console.log(`📋 Available tools: ${Object.keys(tools).join(', ')}`);
    console.log(`🔗 Tools discovery: http://localhost:${PORT}/tools`);
});
// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    server.close(() => {
        console.log('Process terminated');
    });
});
process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    server.close(() => {
        console.log('Process terminated');
    });
});
export default app;
