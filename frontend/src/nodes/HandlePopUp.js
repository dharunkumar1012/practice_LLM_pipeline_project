import { useState, useEffect } from "react";
import "../index.css";

export const HandlePopUp = ({
  id,
  detectedVariables,
  existingValues = {},
  onSelectVariable,
  onCancel,
}) => {
  const [variableValues, setVariableValues] = useState({});

  useEffect(() => {
    const initialValues = {};
    detectedVariables.forEach((variable) => {
      initialValues[variable] = existingValues[variable] || "";
    });
    setVariableValues(initialValues);
  }, [detectedVariables, existingValues]);

  const handleVariableValueChange = (variableName, value) => {
    setVariableValues((prev) => ({
      ...prev,
      [variableName]: value,
    }));
  };

  const handleSave = () => {
    const allHaveValues = detectedVariables.every(
      (variable) => variableValues[variable] && variableValues[variable].trim()
    );

    if (allHaveValues) {
      onSelectVariable(variableValues);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      onSelectVariable({});
    }
  };

  return (
    <div className="handle-popup">
      <div className="handle-popup_title">Define Variables</div>
      <div className="handle-popup_node-info">Node: {id}</div>

      {detectedVariables.length > 0 && (
        <div className="handle-popup_variables-info">
          Found {detectedVariables.length} variable
          {detectedVariables.length > 1 ? "s" : ""}:{" "}
          {detectedVariables.join(", ")}
        </div>
      )}

      <div className="handle-popup_variables-container">
        {detectedVariables.map((variable, index) => (
          <div key={variable} className="handle-popup_variable-item">
            <div className="handle-popup_variable-name">
              Variable: <strong>{variable}</strong>
            </div>
            <div className="handle-popup_textarea-container">
              <label className="handle-popup_textarea-label">Value:</label>
              <textarea
                value={variableValues[variable] || ""}
                onChange={(e) =>
                  handleVariableValueChange(variable, e.target.value)
                }
                placeholder={`Enter the value for ${variable}`}
                className="handle-popup_textarea"
                rows={3}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="handle-popup_buttons">
        <button
          className="handle-popup_button handle-popup_button-save"
          onClick={handleSave}
          disabled={
            !detectedVariables.every(
              (variable) =>
                variableValues[variable] && variableValues[variable].trim()
            )
          }
        >
          Save All
        </button>
        <button
          className="handle-popup_button handle-popup_button-cancel"
          onClick={handleCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
