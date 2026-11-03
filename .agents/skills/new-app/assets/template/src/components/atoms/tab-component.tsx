import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import React from "react";

type TabsProps = {
  tabs: {
    value: string;
    label: string | React.ReactNode;
    content: React.ReactNode;
  }[];
  className?: string;
  listClassName?: string;
  contentClassName?: string;
  value: string;
  setCurrentTab: (value: string) => void;
};

export function TabComponent({
  tabs,
  className,
  listClassName,
  contentClassName,
  value,
  setCurrentTab,
}: TabsProps) {
  return (
    <Tabs
      value={value || tabs[0]?.value}
      onValueChange={(val) => setCurrentTab(val)}
      className={className ?? "gap-6"}
    >
      <TabsList className={listClassName}>
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="px-3 pb-2 text-sm"
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent
          key={tab.value}
          value={tab.value}
          className={contentClassName}
        >
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}

export default TabComponent;
