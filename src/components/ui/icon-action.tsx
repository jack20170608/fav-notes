"use client";

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { Button, buttonVariants } from "@/components/ui/button";
import type { VariantProps } from "class-variance-authority";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

interface IconActionProps
  extends Omit<ButtonPrimitive.Props, "variant" | "size">,
    ButtonVariantProps {
  /** Tooltip 文本 */
  label: string;
  /** Tooltip 位置,默认 bottom */
  side?: "top" | "bottom" | "left" | "right";
  /** 按钮内容(通常是图标) */
  children: React.ReactNode;
}

/**
 * 带 Tooltip 的图标按钮封装,统一 SideNav/TopBar/编辑器工具栏的交互。
 * 透传 shadcn Button 的 variant/size 与 base-ui Button 的原生 props。
 */
export function IconAction({
  label,
  side = "bottom",
  children,
  variant,
  size,
  className,
  ...props
}: IconActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button variant={variant} size={size} className={className} {...props}>
            {children}
          </Button>
        }
      />
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  );
}
