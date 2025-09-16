"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
function activate(context) {
    let disposable = vscode.commands.registerCommand('visual-code.start', () => {
        const panel = vscode.window.createWebviewPanel('reactFlowEditor', 'Visual PHP Editor', vscode.ViewColumn.One, {
            enableScripts: true,
            // Asegurarse de que solo se pueda acceder a los recursos de nuestra carpeta 'build'
            localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, 'webview-ui', 'build')]
        });
        panel.webview.html = getWebviewContent(context, panel.webview);
        panel.webview.onDidReceiveMessage(message => {
            switch (message.command) {
                case 'saveDiagram':
                    if (vscode.workspace.workspaceFolders) {
                        const workspaceRoot = vscode.workspace.workspaceFolders[0].uri.fsPath;
                        const filePath = path.join(workspaceRoot, 'diagram.json');
                        fs.writeFile(filePath, message.data, err => {
                            if (err) {
                                vscode.window.showErrorMessage('Failed to save diagram!');
                            }
                            else {
                                vscode.window.showInformationMessage('Diagram saved successfully!');
                            }
                        });
                    }
                    return;
            }
        }, undefined, context.subscriptions);
    });
    context.subscriptions.push(disposable);
}
function getWebviewContent(context, webview) {
    const buildPath = path.join(context.extensionUri.fsPath, 'webview-ui', 'build');
    const manifestPath = path.join(buildPath, 'manifest.json');
    // Leer el manifest.json directamente en lugar de usar require()
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const mainScript = manifest['src/main.jsx']['file'];
    const mainStyle = manifest['src/main.jsx']['css'][0];
    const scriptPath = path.join(buildPath, mainScript);
    const stylePath = path.join(buildPath, mainStyle);
    const scriptUri = webview.asWebviewUri(vscode.Uri.file(scriptPath));
    const styleUri = webview.asWebviewUri(vscode.Uri.file(stylePath));
    const nonce = getNonce();
    return `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';">
            <title>React Flow Editor</title>
            <link rel="stylesheet" href="${styleUri}">
        </head>
        <body>
            <div id="root"></div>
            <script nonce="${nonce}" src="${scriptUri}"></script>
        </body>
        </html>`;
}
function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}
function deactivate() { }
//# sourceMappingURL=extension.js.map