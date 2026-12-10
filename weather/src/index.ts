#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { registerPlacesGuide } from './tools/places-guide.js';
import { registerWeatherCheck } from './tools/weather-check.js';

console.error('staring..');

function createServer(): McpServer {
    const server = new McpServer({ name: 'weather', version: '1.0.0' });

    registerWeatherCheck(server);
    registerPlacesGuide(server);

    return server;
}

void serveStdio(createServer);
console.error('weather MCP server running');
