import React, { type ReactElement } from "react";
import { PRO_LAYOUT_BLOCKS } from "./blocks/pro-layout-blocks";
import { CONVERSION_INTERACTIVE_BLOCKS } from "./blocks/conversion-interactive-blocks";
import { ENTERPRISE_DISCOVERY_BLOCKS } from "./blocks/enterprise-discovery-blocks";
import { INTERACTIVE_WALKTHROUGH_BLOCKS } from "./blocks/interactive-walkthrough-blocks";
import { ComposableSiteThemeScope } from "./theme/ComposableSiteThemeScope";

export const V4_RUNTIME_BLOCK_MAP = {
  ...PRO_LAYOUT_BLOCKS,
  ...CONVERSION_INTERACTIVE_BLOCKS,
  ...ENTERPRISE_DISCOVERY_BLOCKS,
  ...INTERACTIVE_WALKTHROUGH_BLOCKS,
} as const;

export type V4RuntimeBlockTypeName = keyof typeof V4_RUNTIME_BLOCK_MAP;

type PuckDescriptorOrComponent =
  | React.ComponentType<Record<string, unknown>>
  | { render: (props: Record<string, unknown>) => ReactElement };

export function renderV4RuntimeBlock(
  blockType: string,
  props: Record<string, unknown>,
): ReactElement | null {
  const entry = (
    V4_RUNTIME_BLOCK_MAP as unknown as Record<
      string,
      PuckDescriptorOrComponent | undefined
    >
  )[blockType];
  if (!entry) return null;
  if (typeof entry === "function") {
    return React.createElement(entry, props);
  }
  if (typeof entry === "object" && typeof entry.render === "function") {
    return entry.render(props);
  }
  return null;
}

export const V4_LIGHTWEIGHT_RENDER_REGISTRY: Record<
  V4RuntimeBlockTypeName,
  { render: (props: Record<string, unknown>) => ReactElement }
> = Object.fromEntries(
  (Object.keys(V4_RUNTIME_BLOCK_MAP) as V4RuntimeBlockTypeName[]).map(
    (name) => [
      name,
      {
        render: (props: Record<string, unknown>) =>
          renderV4RuntimeBlock(name, props) ?? React.createElement("div"),
      },
    ],
  ),
) as Record<
  V4RuntimeBlockTypeName,
  { render: (props: Record<string, unknown>) => ReactElement }
>;

export { ComposableSiteThemeScope };
