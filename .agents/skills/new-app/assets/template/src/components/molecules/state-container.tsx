"use client";

import React from "react";
import EmptyState, { EmptyStateProps } from "@/components/atoms/empty-state";
import ErrorState, { ErrorStateProps } from "@/components/atoms/error-state";
import LoadingState, { LoadingStateProps } from "@/components/atoms/loading-state";

export interface StateContainerProps {
  isLoading?: boolean;
  isError?: boolean;
  isEmpty?: boolean;

  loadingProps?: LoadingStateProps;
  loadingComponent?: React.ReactNode;
  emptyProps?: EmptyStateProps;
  emptyComponent?: React.ReactNode;
  errorProps?: ErrorStateProps;
  errorComponent?: React.ReactNode;

  children: React.ReactNode;
}

export function StateContainer({
  isLoading,
  isError,
  isEmpty,
  loadingProps,
  loadingComponent,
  emptyProps,
  emptyComponent,
  errorProps,
  errorComponent,
  children,
}: StateContainerProps) {
  if (
    React.isValidElement(children) &&
    ((children.type as any)?.displayName === "TableData" ||
      (children.props as any)?.columns !== undefined)
  ) {
    return React.cloneElement(children as React.ReactElement<any>, {
      isLoading,
      isError,
      isEmpty,
      loadingProps,
      loadingComponent,
      errorProps,
      errorComponent,
      emptyProps,
      emptyComponent,
    });
  }

  if (isLoading) {
    if (loadingComponent) {
      return <>{loadingComponent}</>;
    }
    return <LoadingState {...loadingProps} />;
  }

  if (isError) {
    if (errorComponent) {
      return <>{errorComponent}</>;
    }
    return <ErrorState {...errorProps} />;
  }

  if (isEmpty) {
    if (emptyComponent) {
      return <>{emptyComponent}</>;
    }
    return <EmptyState {...emptyProps} />;
  }

  return <>{children}</>;
}

export default StateContainer;
