// Scrollovací oblast s vlastním stylem scrollbaru
import * as React from "react";

import { cn } from "@/lib/utils";

type ScrollAreaProps = React.HTMLAttributes<HTMLDivElement>;

const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("overflow-auto", className)} {...props} />
));
ScrollArea.displayName = "ScrollArea";

const ScrollBar = () => null;

export { ScrollArea, ScrollBar };
