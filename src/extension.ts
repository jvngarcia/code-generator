
import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';

export function activate(context: vscode.ExtensionContext) {

    let disposable = vscode.commands.registerCommand('visual-code.start', () => {
        const panel = vscode.window.createWebviewPanel(
            'reactFlowEditor',
            'Visual PHP Editor',
            vscode.ViewColumn.One,
            {
                enableScripts: true,
                // Asegurarse de que solo se pueda acceder a los recursos de nuestra carpeta 'build'
                localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, 'webview-ui', 'build')]
            }
        );

        panel.webview.html = getWebviewContent(context, panel.webview);

        panel.webview.onDidReceiveMessage(
            message => {
                switch (message.command) {
                    case 'saveDiagram':
                        if (vscode.workspace.workspaceFolders) {
                            const workspaceRoot = vscode.workspace.workspaceFolders[0].uri.fsPath;
                            const filePath = path.join(workspaceRoot, 'diagram.json');
                            fs.writeFile(filePath, message.data, err => {
                                if (err) {
                                    vscode.window.showErrorMessage('Failed to save diagram!');
                                } else {
                                    vscode.window.showInformationMessage('Diagram saved successfully!');
                                }
                            });
                        }
                        return;
                }
            },
            undefined,
            context.subscriptions
        );
    });

    context.subscriptions.push(disposable);
}

function getWebviewContent(context: vscode.ExtensionContext, webview: vscode.Webview): string {
    const buildPath = path.join(context.extensionUri.fsPath, 'webview-ui', 'build');
    const manifestPath = path.join(buildPath, '.vite', 'manifest.json');

    // Leer el manifest.json directamente en lugar de usar require()
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    const mainScript = manifest['index.html']['file'];
    const mainStyle = manifest['index.html']['css'][0];
    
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

export function deactivate() {}
