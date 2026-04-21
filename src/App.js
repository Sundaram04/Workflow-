import React, { useState, useCallback } from "react";
import ReactFlow, {
  Background,
  Controls,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
} from "reactflow";
import "reactflow/dist/style.css";

function App() {
  const [nodes, setNodes] = useState([
    {
      id: "1",
      position: { x: 100, y: 100 },
      data: { label: "Start Node", type: "Start" },
    },
    {
      id: "2",
      position: { x: 400, y: 200 },
      data: { label: "Task Node", type: "Task" },
    },
  ]);

  const [edges, setEdges] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [logs, setLogs] = useState([]);

  const inputStyle = {
    width: "100%",
    padding: "8px",
    marginTop: "5px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  };

  const onConnect = (params) => {
    setEdges((eds) => addEdge(params, eds));
  };

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const addNode = (type) => {
    const newNode = {
      id: Date.now().toString(),
      position: {
        x: Math.random() * 500,
        y: Math.random() * 400,
      },
      data: { label: type + " Node", type },
    };

    setNodes((nds) => [...nds, newNode]);
  };

  const onNodeClick = (_, node) => {
    setSelectedNode(node);
    setSelectedEdge(null);
  };

  const onEdgeClick = (_, edge) => {
    setSelectedEdge(edge);
    setSelectedNode(null);
  };

  const deleteNode = () => {
    if (!selectedNode) return;

    setNodes((nds) => nds.filter((n) => n.id !== selectedNode.id));
    setEdges((eds) =>
      eds.filter(
        (e) =>
          e.source !== selectedNode.id && e.target !== selectedNode.id
      )
    );

    setSelectedNode(null);
  };

  const deleteEdge = () => {
    if (!selectedEdge) return;

    setEdges((eds) => eds.filter((e) => e.id !== selectedEdge.id));
    setSelectedEdge(null);
  };

  const updateField = (field, value) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === selectedNode.id
          ? { ...node, data: { ...node.data, [field]: value } }
          : node
      )
    );

    setSelectedNode((prev) => ({
      ...prev,
      data: { ...prev.data, [field]: value },
    }));
  };

  const runWorkflow = () => {
    const hasStart = nodes.some((n) => n.data.type === "Start");
    const hasEnd = nodes.some((n) => n.data.type === "End");

    if (!hasStart || !hasEnd) {
      alert("Add Start and End nodes");
      return;
    }

    const result = nodes.map(
      (n, i) => `Step ${i + 1}: ${n.data.type} - ${n.data.label}`
    );

    setLogs(result);
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "Arial" }}>
      
      {/* Sidebar */}
      <div
        style={{
          width: 220,
          padding: 15,
          background: "#1e293b",
          color: "white",
        }}
      >
        <h3>Workflow</h3>

        <button onClick={() => addNode("Start")}>Start</button><br/><br/>
        <button onClick={() => addNode("Task")}>Task</button><br/><br/>
        <button onClick={() => addNode("Approval")}>Approval</button><br/><br/>
        <button onClick={() => addNode("End")}>End</button>

        <hr />

        <button onClick={runWorkflow}>Run Workflow</button>
      </div>

      {/* Canvas */}
      <div style={{ flex: 1, background: "#0f172a" }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onEdgeClick={onEdgeClick}
          panOnDrag={false}
          fitView
        >
          <Background color="#555" gap={20} />
          <Controls />
        </ReactFlow>
      </div>

      {/* Right Panel */}
      <div
        style={{
          width: 320,
          padding: 15,
          background: "#f1f5f9",
        }}
      >
        <h3>Settings</h3>

        {selectedNode ? (
          <div
            style={{
              background: "#fff",
              padding: "16px",
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            }}
          >
            <h3>{selectedNode.data.type} Settings</h3>

            <div style={{ marginBottom: "12px" }}>
              <label>Label</label>
              <input
                style={inputStyle}
                value={selectedNode.data.label || ""}
                onChange={(e) => updateField("label", e.target.value)}
              />
            </div>

            {selectedNode.data.type === "Task" && (
              <>
                <div style={{ marginBottom: "12px" }}>
                  <label>Description</label>
                  <input
                    style={inputStyle}
                    value={selectedNode.data.description || ""}
                    onChange={(e) =>
                      updateField("description", e.target.value)
                    }
                  />
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label>Assignee</label>
                  <input
                    style={inputStyle}
                    value={selectedNode.data.assignee || ""}
                    onChange={(e) =>
                      updateField("assignee", e.target.value)
                    }
                  />
                </div>
              </>
            )}

            {selectedNode.data.type === "Approval" && (
              <>
                <div style={{ marginBottom: "12px" }}>
                  <label>Role</label>
                  <input
                    style={inputStyle}
                    value={selectedNode.data.role || ""}
                    onChange={(e) => updateField("role", e.target.value)}
                  />
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label>Threshold</label>
                  <input
                    style={inputStyle}
                    type="number"
                    value={selectedNode.data.threshold || ""}
                    onChange={(e) =>
                      updateField("threshold", e.target.value)
                    }
                  />
                </div>
              </>
            )}

            <button
              onClick={deleteNode}
              style={{
                width: "100%",
                padding: "10px",
                background: "#ef4444",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Delete Node
            </button>
          </div>
        ) : (
          <p style={{ color: "#64748b" }}>Select a node</p>
        )}

        {selectedEdge && (
          <div
            style={{
              marginTop: "20px",
              background: "#fff",
              padding: "12px",
              borderRadius: "10px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            }}
          >
            <h4>Connection</h4>
            <button
              onClick={deleteEdge}
              style={{
                width: "100%",
                padding: "8px",
                background: "#f87171",
                color: "white",
                border: "none",
                borderRadius: "6px",
              }}
            >
              Delete Connection
            </button>
          </div>
        )}

        <hr />

        <h4>Logs</h4>
        {logs.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
      </div>
    </div>
  );
}

export default App;