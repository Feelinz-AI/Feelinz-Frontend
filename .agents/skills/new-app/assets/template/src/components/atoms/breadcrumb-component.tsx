import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";
import { Link } from "next-view-transitions";
import React from "react";

interface BreadcrumbItemData {
  label: string;
  path: string;
}

export default function BreadcrumbComponent({
  items,
}: {
  items: BreadcrumbItemData[];
}) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {items.map((item, index) => (
          <React.Fragment key={item.path}>
            <BreadcrumbItem>
              <BreadcrumbLink
                asChild
                className={cn(
                  "capitalize font-semibold text-sm",
                  index < items.length - 1 ? "text-muted-foreground" : "text-foreground"
                )}
              >
                <Link href={item.path}>
                  {item.label.replaceAll("_", " ").replaceAll("-", " ")}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {index < items.length - 1 && (
              <BreadcrumbSeparator className="text-muted-foreground" />
            )}
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
