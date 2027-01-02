const URL = "https://shreyashgondane.com/lab/glassbox/glassbox_mcp.py";

/** How to plug the public Casebook and error rate into an AI assistant that speaks MCP. */
export function McpHowTo() {
  return (
    <div>
      <h2 className="text-[20px] text-t1">Ask your own AI assistant</h2>
      <p className="mt-sp2 text-[13.5px] text-t2">
        A read-only MCP server gives your assistant the Casebook and this error rate. No account or key. You need{" "}
        <a className="font-semibold text-teal" href="https://docs.astral.sh/uv/" target="_blank" rel="noopener noreferrer">uv</a>, and you can{" "}
        <a className="font-semibold text-teal" href={URL} target="_blank" rel="noopener noreferrer">read the file first</a>.
      </p>
      <pre className="mono mt-sp3 overflow-x-auto rounded-r2 border border-border bg-bg2 p-sp3 text-[12px] text-t2">{`# Claude Code
claude mcp add glassbox -- uv run ${URL}

# Other MCP clients
{ "mcpServers": { "glassbox": { "command": "uv", "args": ["run", "${URL}"] } } }`}</pre>
    </div>
  );
}
