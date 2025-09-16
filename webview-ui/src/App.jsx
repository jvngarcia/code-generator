import { useState, useCallback } from "react";
import {
  ReactFlow,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Background,
  Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { IconChartCandle } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

const initialNodes = [
  { id: "n1", position: { x: 0, y: 0 }, data: { label: "Node 1" } },
  { id: "n2", position: { x: 0, y: 100 }, data: { label: "Node 2" } },
];
const initialEdges = [{ id: "n1-n2", source: "n1", target: "n2" }];

const vscode = acquireVsCodeApi();

export default function App() {
  const colorMode = "dark";
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const onNodesChange = useCallback(
    (changes) =>
      setNodes((nodesSnapshot) => applyNodeChanges(changes, nodesSnapshot)),
    []
  );
  const onEdgesChange = useCallback(
    (changes) =>
      setEdges((edgesSnapshot) => applyEdgeChanges(changes, edgesSnapshot)),
    []
  );
  const onConnect = useCallback(
    (params) => setEdges((edgesSnapshot) => addEdge(params, edgesSnapshot)),
    []
  );

  const handleSave = () => {
    const diagram = { nodes, edges };
    vscode.postMessage({
      command: "saveDiagram",
      data: JSON.stringify(diagram, null, 2),
    });
  };

  return (
    <div style={{ width: "100svw", height: "100svh" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        colorMode={colorMode}
        fitView
      >
        <Background />

        <Panel position="top-left">
          <Button variant="outline" onClick={handleSave}>
            <IconChartCandle /> Generate Diagram
          </Button>
        </Panel>
      </ReactFlow>
    </div>
  );
}
