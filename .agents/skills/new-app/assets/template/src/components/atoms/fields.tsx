import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "../ui/input-group";
import { Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command";
import { Checkbox } from "../ui/checkbox";

interface InputFieldProps extends React.ComponentProps<"input"> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  error?: string;
  containerClassName?: string;
}

export function InputField({
  className,
  containerClassName,
  type,
  leftIcon,
  placeholder = "Search",
  error,
  rightIcon,
  isFormField = false,
  ...props
}: InputFieldProps & {
  isFormField?: boolean;
}) {
  return (
    <InputGroup className={cn("relative", isFormField && "h-10", containerClassName)}>
      {leftIcon && <InputGroupAddon align="inline-start">{leftIcon}</InputGroupAddon>}
      <InputGroupInput
        className={cn(className, isFormField && "h-10")}
        type={type}
        placeholder={placeholder}
        {...props}
      />
      {rightIcon && <InputGroupAddon align="inline-end">{rightIcon}</InputGroupAddon>}
      {error && <p className="text-xs text-destructive mt-1 font-medium">{error}</p>}
    </InputGroup>
  );
}

export function SearchField({
  placeholder = "Search",
  className,
  containerClassName,
  ...props
}: {
  containerClassName?: string;
} & React.ComponentProps<"input">) {
  return (
    <InputField
      placeholder={placeholder}
      leftIcon={<Search className="size-4 text-muted-foreground" />}
      className={cn(className)}
      isFormField
      containerClassName={containerClassName}
      {...props}
    />
  );
}

export function SelectField({
  triggerText,
  icon,
  align = "start",
  grouplabel,
  options,
  contentClassName,
  value,
  onValueChange,
  className,
  defaultValue,
  disabled,
  isFormField = false,
}: {
  triggerText?: ReactNode;
  icon?: React.ReactNode;
  align?: "center" | "start" | "end";
  grouplabel?: string;
  options: { label: string | React.ReactNode; value: string }[];
  contentClassName?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  defaultValue?: string;
  disabled?: boolean;
  isFormField?: boolean;
}) {
  return (
    <Select
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <SelectTrigger
        className={cn(
          "text-sm h-10 focus-visible:ring-0 focus-visible:bg-muted/50 hover:bg-muted/40",
          isFormField && "data-placeholder:text-muted-foreground",
          className
        )}
      >
        {icon && icon}
        <SelectValue placeholder={triggerText || "Select"} />
      </SelectTrigger>
      <SelectContent align={align} className={cn("shadow-lg", contentClassName)}>
        <SelectGroup>
          {grouplabel ? <SelectLabel>{grouplabel}</SelectLabel> : null}
          {options.map((option, index) => (
            <SelectItem value={option.value} key={index}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

export function MultiSelectField({
  label,
  showSearch,
  options,
}: {
  label: string;
  showSearch?: boolean;
  options: {
    label: string | React.ReactNode;
    value: string;
  }[];
}) {
  return (
    <div>
      <Command className="space-y-3 p-4" defaultValue="" loop={false}>
        <p className="text-muted-foreground font-semibold text-xs">{label}</p>
        {showSearch ? (
          <CommandInput placeholder={`Search ${label}`} className="h-9 bg-transparent" />
        ) : null}
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {options.map((option) => (
            <CommandItem
              key={option.value}
              className="flex items-center text-foreground font-normal text-sm gap-2"
            >
              <Checkbox id={option.value} />
              <label htmlFor={option.value} className="cursor-pointer">{option.label}</label>
            </CommandItem>
          ))}
        </CommandList>
      </Command>
    </div>
  );
}
