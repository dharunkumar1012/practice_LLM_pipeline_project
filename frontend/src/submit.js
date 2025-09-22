import { useStore } from "./store";
import { shallow } from "zustand/shallow";
import { useState } from "react";

export const SubmitButton = () => {
  const { nodes, edges } = useStore(
    (state) => ({
      nodes: state.nodes,
      edges: state.edges,
    }),
    shallow
  );

  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState(null);

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("http://localhost:8000/pipelines/parse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nodes: nodes,
          edges: edges,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setModalData(data);
      setShowModal(true);
    } catch (error) {
      console.error("Error submitting pipeline:", error);
      alert(` Error submitting pipeline: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setModalData(null);
  };

  return (
    <>
      <div className="submit-button-container">
        <button
          className={`submit-button ${isLoading ? "loading" : ""}`}
          onClick={handleSubmit}
          disabled={isLoading}
        >
          <span className="submit-button-icon">{isLoading ? "⏳" : "🚀"}</span>
          <span className="submit-button-text">
            {isLoading ? "Analyzing..." : "Submit Pipeline"}
          </span>
        </button>
      </div>

      {showModal && modalData && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Pipeline Analysis Results</h2>
              <button className="modal-close" onClick={closeModal}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="result-item">
                <span className="result-icon">📊</span>
                <span className="result-label">Nodes:</span>
                <span className="result-value">{modalData.num_nodes}</span>
              </div>
              <div className="result-item">
                <span className="result-icon">🔗</span>
                <span className="result-label">Edges:</span>
                <span className="result-value">{modalData.num_edges}</span>
              </div>
              <div className="result-item">
                <span className="result-icon">
                  {modalData.is_dag ? "✅" : "❌"}
                </span>
                <span className="result-label">DAG Status:</span>
                <span
                  className={`result-value ${
                    modalData.is_dag ? "success" : "error"
                  }`}
                >
                  {modalData.is_dag
                    ? "Valid DAG"
                    : "Not a DAG (contains cycles)"}
                </span>
              </div>
              <div className="result-message">
                {modalData.is_dag
                  ? "🎉 Your pipeline is valid and can be executed!"
                  : "⚠️ Your pipeline contains cycles and needs to be fixed before execution."}
              </div>
            </div>
            <div className="modal-footer">
              <button className="modal-button" onClick={closeModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
