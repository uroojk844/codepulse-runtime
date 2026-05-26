import * as vscode from "vscode";
import { exec } from "child_process";
import { performance } from "perf_hooks";

export function activate(context: vscode.ExtensionContext) {
  const statusBar = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100,
  );

  statusBar.text = "⚡ CodePulse";

  statusBar.show();

  const disposable = vscode.commands.registerCommand(
    "codepulse.measure",
    async () => {
      const editor = vscode.window.activeTextEditor;

      if (!editor) {
        vscode.window.showErrorMessage("No active file.");
        return;
      }

      const filePath = editor.document.uri.fsPath;

      const language = editor.document.languageId;

      let command = "";

      switch (language) {
        case "javascript":
          command = `node --trace-gc "${filePath}"`;
          break;

        case "typescript":
          command = `npx ts-node "${filePath}"`;
          break;

        case "python":
          command = `python "${filePath}"`;
          break;

        default:
          vscode.window.showErrorMessage(`Unsupported language: ${language}`);
          return;
      }

      statusBar.text = "⏳ Measuring...";

      const start = performance.now();

      exec(command, (error, stdout, stderr) => {
        const runtime = (performance.now() - start).toFixed(2);

        const memory = (process.memoryUsage().rss / 1024 / 1024).toFixed(2);

        if (error) {
          vscode.window.showErrorMessage(stderr || error.message);
          return;
        }

        statusBar.text = `⚡ ${runtime}ms | 🧠 ${memory}KB`;
      });
    },
  );

  context.subscriptions.push(disposable);

  context.subscriptions.push(statusBar);
}

export function deactivate() {}
