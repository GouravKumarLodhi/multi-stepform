
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";

const addressSchema = z.object({
  addressLine1: z.string().min(1, "Address required"),
  addressLine2: z.string().optional(),
  city: z.string().min(1, "City required"),
  state: z.string().min(1, "State required"),
  zipCode: z
    .string()
    .min(1, "Zip required")
    .regex(/^\d+$/, "Digits only"),
  country: z.string().min(1, "Country required"),
});

type AddressFormType = z.infer<typeof addressSchema>;

export default function AddressStep3({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AddressFormType>({
    resolver: zodResolver(addressSchema),
  });

  const [states, setStates] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [fixedCountry, setFixedCountry] = useState<string>("");

  const selectedState = watch("state");

  // Load Step1 country + Step3 saved data
  useEffect(() => {
    const savedStep1 = JSON.parse(localStorage.getItem("stepOneData") || "{}");
    if (savedStep1?.country) {
      setValue("country", savedStep1.country);
      setFixedCountry(savedStep1.country); // readonly ke liye
    }

    const savedStep3 = JSON.parse(localStorage.getItem("stepThreeData") || "{}");
    if (savedStep3) {
      Object.keys(savedStep3).forEach((key) => {
        setValue(key as keyof AddressFormType, savedStep3[key]);
      });
    }
  }, [setValue]);

  // Fetch states for the fixed country
  useEffect(() => {
    if (!fixedCountry) return;
    axios
      .post("https://countriesnow.space/api/v0.1/countries/states", {
        country: fixedCountry,
      })
      .then((res) => {
        const stateList = res.data.data.states.map((s: any) => s.name);
        setStates(stateList);
      });
  }, [fixedCountry]);

  // Fetch cities when state selected
  useEffect(() => {
    if (!fixedCountry || !selectedState) return;
    axios
      .post("https://countriesnow.space/api/v0.1/countries/state/cities", {
        country: fixedCountry,
        state: selectedState,
      })
      .then((res) => {
        setCities(res.data.data);
        setValue("city", "");
      });
  }, [fixedCountry, selectedState, setValue]);

  const onSubmit = (data: AddressFormType) => {
    localStorage.setItem("stepThreeData", JSON.stringify(data));
    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-lg mx-auto bg-white shadow-lg rounded-2xl p-6 space-y-5"
    >
      <h2 className="text-2xl font-bold text-gray-800 border-b pb-2">
        Step 3 – Address Details
      </h2>

     
      <div>
        <label className="block font-medium text-gray-700 mb-1">
          Address Line 1
        </label>
        <input
          type="text"
          {...register("addressLine1")}
          className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.addressLine1 ? "border-red-500" : "border-gray-300"
          }`}
        />
        {errors.addressLine1 && (
          <p className="text-red-500 text-sm mt-1">
            {errors.addressLine1.message}
          </p>
        )}
      </div>

  
      <div>
        <label className="block font-medium text-gray-700 mb-1">
          Address Line 2 (Optional)
        </label>
        <input
          type="text"
          {...register("addressLine2")}
          className="w-full border rounded-lg p-2 border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

  
      <div>
        <label className="block font-medium text-gray-700 mb-1">Country</label>
        <input
          type="text"
          {...register("country")}
          value={fixedCountry}
          readOnly
          className="w-full border rounded-lg p-2 bg-gray-100 cursor-not-allowed"
        />
      </div>


      <div>
        <label className="block font-medium text-gray-700 mb-1">State</label>
        <select
          {...register("state")}
          className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.state ? "border-red-500" : "border-gray-300"
          }`}
        >
          <option value="">Select state</option>
          {states.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {errors.state && (
          <p className="text-red-500 text-sm mt-1">{errors.state.message}</p>
        )}
      </div>

  
      <div>
        <label className="block font-medium text-gray-700 mb-1">City</label>
        <select
          {...register("city")}
          className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.city ? "border-red-500" : "border-gray-300"
          }`}
        >
          <option value="">Select city</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {errors.city && (
          <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>
        )}
      </div>


      <div>
        <label className="block font-medium text-gray-700 mb-1">Zip Code</label>
        <input
          type="text"
          {...register("zipCode")}
          className={`w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.zipCode ? "border-red-500" : "border-gray-300"
          }`}
        />
        {errors.zipCode && (
          <p className="text-red-500 text-sm mt-1">
            {errors.zipCode.message}
          </p>
        )}
      </div>

      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={onBack}
          className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg"
        >
          Back
        </button>
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
        >
          Next
        </button>
      </div>
    </form>
  );
}
