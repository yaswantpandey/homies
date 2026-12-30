import React from "react";
import BoltIcon from "@mui/icons-material/Bolt";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import CarpenterIcon from "@mui/icons-material/Carpenter";
import FormatPaintIcon from "@mui/icons-material/FormatPaint";
import BugReportIcon from "@mui/icons-material/BugReport";
import BuildIcon from "@mui/icons-material/Build";

interface TradeIconProps {
  category: string;
  size?: number;
  className?: string;
}

export function TradeIcon({ category, size = 18, className }: TradeIconProps) {
  switch (category) {
    case "electrical":
      return <BoltIcon sx={{ fontSize: size }} className={className} />;
    case "plumbing":
      return <WaterDropIcon sx={{ fontSize: size }} className={className} />;
    case "cleaning":
      return <CleaningServicesIcon sx={{ fontSize: size }} className={className} />;
    case "appliances":
      return <AcUnitIcon sx={{ fontSize: size }} className={className} />;
    case "carpentry":
      return <CarpenterIcon sx={{ fontSize: size }} className={className} />;
    case "painting":
      return <FormatPaintIcon sx={{ fontSize: size }} className={className} />;
    case "pest-control":
      return <BugReportIcon sx={{ fontSize: size }} className={className} />;
    default:
      return <BuildIcon sx={{ fontSize: size }} className={className} />;
  }
}
