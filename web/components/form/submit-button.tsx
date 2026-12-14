import { useFormState } from "react-hook-form";
import { Button } from "@/components/ui/button";

interface SubmitButtonProps {
  children: React.ReactNode;
}

export default function SubmitButton({ children }: SubmitButtonProps) {
  const formState = useFormState();
  return (
    <Button type="submit" disabled={formState.isSubmitting}>
      {children}
    </Button>
  );
}
