
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const formSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  username: z.string().min(1, "Username is required"),
  email: z.string().email("Invalid email").min(1, "Email is required"),
  gender: z.string().min(1, "Gender is required"),
  country: z.string().min(1, "Country is required"),
  countryCode: z.string().min(1, "Code is required"),
  mobile: z
    .string()
    .min(6, "Mobile is required")
    .regex(/^\d+$/, "Digits only"),
});

type FormSchemaType = z.infer<typeof formSchema>;

interface Country {
  name: string;
  code: string;
  callingCode: string;
}

export default function Basicstep1({ onNext }: { onNext: () => void }) {
  const [countries, setCountries] = useState<Country[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormSchemaType>({ resolver: zodResolver(formSchema) });

  const selectedCountry = watch("country");

  // Fetch countries
  useEffect(() => {
    fetch("https://restcountries.com/v3.1/all?fields=name,cca2,idd")
      .then((res) => res.json())
      .then((data) => (Array.isArray(data) ? data : []))
      .then((data) =>
        data
          .map((c: any) => ({
            name: c.name?.common ?? "",
            code: c.cca2 ?? "",
            callingCode: c.idd?.root
              ? `${c.idd.root}${c.idd.suffixes?.[0] ?? ""}`
              : "",
          }))
          .filter((c: Country) => c.name)
          .sort((a, b) => a.name.localeCompare(b.name))
      )
      .then(setCountries)
      .catch((err) => console.error("Failed to fetch countries:", err));
  }, []);

  // Restore saved data
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("stepOneData") || "{}");
    Object.keys(saved).forEach((key) => {
      setValue(key as keyof FormSchemaType, saved[key]);
    });
  }, [setValue]);

  // Auto fill country code
  useEffect(() => {
    if (selectedCountry) {
      const countryObj = countries.find((c) => c.name === selectedCountry);
      if (countryObj?.callingCode) {
        setValue("countryCode", countryObj.callingCode);
      }
    }
  }, [selectedCountry, countries, setValue]);

  // Submit handler
  const onSubmit = (data: FormSchemaType) => {
    const finalData = {
      ...data,
      fullMobile: `${data.countryCode}${data.mobile}`,
    };
    localStorage.setItem("stepOneData", JSON.stringify(finalData));
    onNext();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-2xl bg-white p-8 rounded-xl shadow-lg space-y-6"
      >
        <h2 className="text-2xl font-bold text-center mb-4">
          Step 1 - Basic Info
        </h2>

        {/* First & Last Name */}
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block font-medium mb-1">First Name</label>
            <input
              type="text"
              {...register("firstName")}
              className="w-full border p-2 rounded"
            />
            <p className="text-red-500 text-sm">{errors.firstName?.message}</p>
          </div>

          <div className="flex-1">
            <label className="block font-medium mb-1">Last Name</label>
            <input
              type="text"
              {...register("lastName")}
              className="w-full border p-2 rounded"
            />
            <p className="text-red-500 text-sm">{errors.lastName?.message}</p>
          </div>
        </div>

        {/* Username & Email */}
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block font-medium mb-1">Username</label>
            <input
              type="text"
              {...register("username")}
              className="w-full border p-2 rounded"
            />
            <p className="text-red-500 text-sm">{errors.username?.message}</p>
          </div>

          <div className="flex-1">
            <label className="block font-medium mb-1">Email</label>
            <input
              type="email"
              {...register("email")}
              className="w-full border p-2 rounded"
            />
            <p className="text-red-500 text-sm">{errors.email?.message}</p>
          </div>
        </div>

        {/* Gender & Country */}
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block font-medium mb-1">Gender</label>
            <select
              {...register("gender")}
              className="w-full border p-2 rounded"
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <p className="text-red-500 text-sm">{errors.gender?.message}</p>
          </div>

          <div className="flex-1">
            <label className="block font-medium mb-1">Country</label>
            <select
              {...register("country")}
              className="w-full border p-2 rounded"
            >
              <option value="">Select Country</option>
              {countries.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <p className="text-red-500 text-sm">{errors.country?.message}</p>
          </div>
        </div>

        {/* Mobile */}
        <div>
          <label className="block font-medium mb-1">Mobile</label>
          <div className="flex">
            <input
              type="text"
              {...register("countryCode")}
              readOnly
              className="w-24 border p-2 rounded-l bg-gray-100"
            />
            <input
              type="text"
              {...register("mobile")}
              className="flex-1 border p-2 rounded-r"
              placeholder="Enter mobile number"
              maxLength={10}
            />
          </div>
          <p className="text-red-500 text-sm">{errors.mobile?.message}</p>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Next
        </button>
      </form>
    </div>
  );
}
