const statusCodes = {
  // 1xx Informational
  100: "Continue",
  101: "Switching Protocols",
  102: "Processing",
  103: "Early Hints",

  // 2xx Success
  200: "OK",
  201: "Created",
  202: "Accepted",
  204: "No Content",
  205: "Reset Content",
  206: "Partial Content",

  // 3xx Redirection
  300: "Multiple Choices",
  301: "Moved Permanently",
  302: "Found",
  303: "See Other",
  304: "Not Modified",
  307: "Temporary Redirect",
  308: "Permanent Redirect",

  // 4xx Client Errors
  400: "Bad Request",
  401: "Unauthorized",
  402: "Payment Required",
  403: "Forbidden",
  404: "Not Found",
  405: "Method Not Allowed",
  406: "Not Acceptable",
  407: "Proxy Authentication Required",
  408: "Request Timeout",
  409: "Conflict",
  410: "Gone",
  411: "Length Required",
  412: "Precondition Failed",
  413: "Payload Too Large",
  414: "URI Too Long",
  415: "Unsupported Media Type",
  416: "Range Not Satisfiable",
  417: "Expectation Failed",
  418: "I'm a teapot (RFC 2324)",
  422: "Unprocessable Entity",
  429: "Too Many Requests",
  431: "Request Header Fields Too Large",
  451: "Unavailable For Legal Reasons",

  // 5xx Server Errors
  500: "Internal Server Error",
  501: "Not Implemented",
  502: "Bad Gateway",
  503: "Service Unavailable",
  504: "Gateway Timeout",
  505: "HTTP Version Not Supported",
  506: "Variant Also Negotiates",
  507: "Insufficient Storage",
  508: "Loop Detected",
  510: "Not Extended",
  511: "Network Authentication Required",
};

const statusColors = {
  // 1xx Informational
  100: "lightblue",
  101: "lightblue",
  102: "lightblue",
  103: "lightblue",

  // 2xx Success
  200: "green",
  201: "green",
  202: "green",
  204: "green",
  205: "green",
  206: "green",

  // 3xx Redirection
  300: "orange",
  301: "orange",
  302: "orange",
  303: "orange",
  304: "orange",
  307: "orange",
  308: "orange",

  // 4xx Client Errors
  400: "red",
  401: "red",
  402: "red",
  403: "red",
  404: "red",
  405: "red",
  406: "red",
  407: "red",
  408: "red",
  409: "red",
  410: "red",
  411: "red",
  412: "red",
  413: "red",
  414: "red",
  415: "red",
  416: "red",
  417: "red",
  418: "red",
  422: "red",
  429: "red",
  431: "red",
  451: "red",

  // 5xx Server Errors
  500: "purple",
  501: "purple",
  502: "purple",
  503: "purple",
  504: "purple",
  505: "purple",
  506: "purple",
  507: "purple",
  508: "purple",
  510: "purple",
  511: "purple",
};

const mediaTypes = {
  captureScreenShot: "Screenshot",
  screenRecording: "Recording",
  playInstantReplays: " Instant Replay",
};

export { statusCodes, statusColors, mediaTypes };
