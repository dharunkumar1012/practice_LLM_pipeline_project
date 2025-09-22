
import { DraggableNode } from "./draggableNode";

export const PipelineToolbar = () => {
  return (
    <div className="pipeline-toolbar">
      <div className="toolbar-content">
        <div className="toolbar-header">
          <h2 className="toolbar-title">Dharun Kumar</h2>
          <p className="toolbar-subtitle">
            Drag components to build your pipeline
          </p>
        </div>
        <div className="toolbar-buttons">
          <DraggableNode type="customInput" label="Input" />
          <DraggableNode type="llm" label="LLM" />
          <DraggableNode type="customOutput" label="Output" />
          <DraggableNode type="text" label="Text" />
        </div>
      </div>
    </div>
  );
};
