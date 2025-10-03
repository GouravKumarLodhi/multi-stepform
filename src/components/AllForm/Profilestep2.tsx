
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store";
import { uploadProfilePic, setFormData } from "@/store/slices/formSlice";

const profileSchema = z.object({
  bio: z.string().min(1, "Bio required"),
  dateOfBirth: z.string().min(1, "Date of Birth required"),
  profileImage: z.string().min(1, "Profile image required"),
});

type ProfileFormType = z.infer<typeof profileSchema>;

export default function Profilestep2({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const { uploading, profilePicUrl, data } = useSelector(
    (state: RootState) => state.form
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileFormType>({
    resolver: zodResolver(profileSchema),
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Restore saved data
  useEffect(() => {
    const savedData = JSON.parse(localStorage.getItem("stepTwoData") || "{}");
    const initialData = { ...data, ...savedData };

    if (initialData.bio) setValue("bio", initialData.bio);
    if (initialData.dateOfBirth) setValue("dateOfBirth", initialData.dateOfBirth);

    const initialImage = initialData.profileImage || profilePicUrl || null;
    if (initialImage) {
      setValue("profileImage", initialImage);
      setImagePreview(initialImage);
    }
  }, [data, profilePicUrl, setValue]);

  // Handle image change
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    //  Local preview turant dikh jayegi
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);

    //  Upload to API
    dispatch(uploadProfilePic(file)).then((action) => {
      if (uploadProfilePic.fulfilled.match(action)) {
        const url = action.payload as string;
        dispatch(setFormData({ profileImage: url }));
        setValue("profileImage", url);

        // Final API URL se replace kar do
        setImagePreview(url);
      } else {
        alert("Image upload failed. Please try again.");
      }
    });
  };

  // On submit
  const onSubmit = (formData: ProfileFormType) => {
    dispatch(setFormData(formData));
    localStorage.setItem("stepTwoData", JSON.stringify(formData));
    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 max-w-lg mx-auto p-4 bg-white rounded shadow"
    >
      <h2 className="text-xl font-bold">Step 2 - Profile</h2>

      {/* Bio */}
      <div>
        <label>Bio</label>
        <textarea
          {...register("bio")}
          className="w-full border p-2 rounded"
          placeholder="Write something about yourself..."
        />
        <p className="text-red-500 text-sm">{errors.bio?.message}</p>
      </div>

      {/* Date of Birth */}
      <div>
        <label>Date of Birth</label>
        <input
          type="date"
          {...register("dateOfBirth")}
          className="w-full border p-2 rounded"
        />
        <p className="text-red-500 text-sm">{errors.dateOfBirth?.message}</p>
      </div>

      {/* Profile Image */}
      <div>
        <label>Profile Image</label>
        <input type="file" accept="image/*" onChange={handleImageChange} />
        {uploading && <p className="text-blue-500 text-sm">Uploading...</p>}

        {imagePreview && (
          <img
            src={imagePreview}
            alt="Preview"
            className="w-32 h-32 mt-2 object-cover rounded border"
          />
        )}

        <p className="text-red-500 text-sm">{errors.profileImage?.message}</p>
      </div>

      {/* Buttons */}
      <div className="flex justify-between">
        <button
          type="button"
          onClick={onBack}
          className="bg-gray-500 text-white px-4 py-2 rounded"
        >
          Back
        </button>
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Next
        </button>
      </div>
    </form>
  );
}
