"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface ExportButtonProps {
  onExport: () => Promise<void>;
  label?: string;
  disabled?: boolean;
}

export function ExportButton({
  onExport,
  label = "Export CSV",
  disabled,
}: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={disabled || isExporting}
      onClick={async () => {
        setIsExporting(true);
        try {
          await onExport();
        } finally {
          setIsExporting(false);
        }
      }}
    >
      <Download className="mr-2 h-4 w-4" />
      {isExporting ? "Exporting..." : label}
    </Button>
  );
}
