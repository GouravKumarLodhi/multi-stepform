
import React, { useEffect, useState } from "react";

import { Pencil } from "lucide-react";

type PreviewStep4Props = {
  onBack: () => void;
};

export default function PreviewStep4({ onBack }: PreviewStep4Props) {
  const [formData, setFormData] = useState<any>({});
  const [editingField, setEditingField] = useState<string | null>(null);

  useEffect(() => {
    const step1 = JSON.parse(localStorage.getItem("stepOneData") || "{}");
    const step2 = JSON.parse(localStorage.getItem("stepTwoData") || "{}");
    const step3 = JSON.parse(localStorage.getItem("stepThreeData") || "{}");
  setFormData({ ...step1, ...step2, ...step3 });
  }, []);

  const updateData = (newData: any) => {
    setFormData(newData);
    localStorage.setItem("finalFormData", JSON.stringify(newData));
  };

  const handleChange = (field: string, value: string) => {
    updateData({ ...formData, [field]: value });
  };

  const handleImageChange = (field: string, file: File | null) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
  updateData({ ...formData, [field]: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    alert("  Submitted ");
  };

  const renderField = (label: string, field: string, type: string = "text") => (
    <div key={field} className="flex items-center gap-2">
      <div className="flex-1">
        <label className="font-medium capitalize">{label}</label>
        <input
     type={type}
    value={formData[field] || ""}
   onChange={(e) => handleChange(field, e.target.value)}
          className={`w-full border p-2 rounded mt-1 ${
            editingField !== field ? "bg-gray-100" : ""
          }`}
          readOnly={editingField !== field}
        />
      </div>
      <button
        type="button"
        onClick={() => setEditingField(editingField === field ? null : field)}
        className="p-2"
      >
        <Pencil size={18} className="text-gray-600" />
      </button>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold text-center bg-pink-600 text-white p-2 rounded">
        Preview & Submit
      </h1>

    
      <div className="bg-gray-50 p-4 rounded shadow space-y-2">
        <h2 className="font-bold text-lg">Basic Info</h2>
        {["firstName", "lastName", "username", "email", "mobile", "gender", "country"].map(
          (field) => renderField(field, field)
        )}
      </div>

      <div className="bg-gray-50 p-4 rounded shadow space-y-2">
        <h2 className="font-bold text-lg">Profile Info</h2>
        {renderField("bio", "bio")}
        {renderField("Date of Birth", "dateOfBirth", "date")}

        <div className="flex items-center gap-2">
          <div className="flex-1">
            <label className="font-medium">Profile Image</label>
            {(formData.profileImage || formData.profilePic) && (
              <img
                src={formData.profileImage || formData.profilePic}
                alt="Profile"
                className="w-32 h-32 object-cover rounded mt-1 mb-2"
              />
            )}
            {editingField === "profileImage" && (
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  handleImageChange("profileImage", e.target.files?.[0] || null)
                }
              />
            )}
          </div>
          <button
            type="button"
            onClick={() =>
              setEditingField(editingField === "profileImage" ? null : "profileImage")
            }
            className="p-2"
          >
            <Pencil size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

   
      <div className="bg-gray-50 p-4 rounded shadow space-y-2">
        <h2 className="font-bold text-lg">Address Info</h2>
        {["addressLine1", "addressLine2", "city", "state", "zipCode", "country"].map(
          (field) => renderField(field, field)
        )}
      </div>


      <div className="flex justify-between mt-4">
        <button
          type="button"
          onClick={onBack}
          className="bg-gray-500 text-white px-4 py-2 rounded"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Submit
        </button>
      </div>
    </div>
  );
}
