import AddressStep3 from "@/components/AllForm/AddressStep3";
import Basicstep1 from "@/components/AllForm/Basicstep1";
import PreviewStep4 from "@/components/AllForm/Previewstep4";
import Profilestep2 from "@/components/AllForm/Profilestep2";
import Progressbar from "@/components/AllForm/Progressbar";
import { useState } from "react";

export function MultiStepForm() {
const [step, setStep] = useState(1)
  const totalSteps = 4;
 const steps = ["Basic Info", "Profile", "Address", "Preview"];



     const nextStep = () => setStep((prev) => Math.min(prev + 1, totalSteps));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));
  return (
    <div className="p-6 ml-10">
        <div className="ml-48">
      <Progressbar currentStep={step} steps={steps} />

{step === 1 && <Basicstep1 onNext={nextStep} />}
      {step === 2 && <Profilestep2 onNext={nextStep} onBack={prevStep} />}
 {step === 3 && <AddressStep3 onNext={nextStep} onBack={prevStep} />}
    {step === 4 && <PreviewStep4 onBack={prevStep} />}
    </div>
    
</div>
  );
}
