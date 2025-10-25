/**
 * Log handler service for receiving console logs from offscreen scripts
 */

export const handleLogMessage = (request, sender) => {
  // Log the message to the service worker console with timestamp
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [Offscreen Log]`, ...request.data);
  
  // Also log to the service worker console with different log levels based on content
  const logMessage = request.data.join(' ');
  if (logMessage.includes('error') || logMessage.includes('Error')) {
    console.error('[Offscreen Error]', ...request.data);
  } else if (logMessage.includes('warn') || logMessage.includes('Warn')) {
    console.warn('[Offscreen Warning]', ...request.data);
  }
  
  // You can also store these logs or send them elsewhere if needed
  // For example, you could dispatch to the store or send to a remote service
  
  return { status: 'logged', timestamp };
};
