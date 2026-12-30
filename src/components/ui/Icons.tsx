"use client";

import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  CodeIcon,
  ComputerIcon,
  Copy01Icon,
  DatabaseIcon,
  DashboardSquare01Icon,
  Download01Icon,
  File01Icon,
  FileCodeIcon,
  FilterHorizontalIcon,
  Folder01Icon,
  FolderOpenIcon,
  InformationCircleIcon,
  Layers01Icon,
  CommandIcon,
  LockPasswordIcon,
  Menu01Icon,
  Moon02Icon,
  Notification02Icon,
  PlayIcon,
  Refresh04Icon,
  Remove01Icon,
  Search01Icon,
  Shield01Icon,
  SidebarRight01Icon,
  SmartPhone01Icon,
  Sun01Icon,
  Tick01Icon,
  TranslateIcon,
  ViewIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/cn";

export interface HugeIconProps {
  className?: string;
  size?: number | string;
  strokeWidth?: number;
  "aria-hidden"?: boolean;
}

function createHugeIcon(icon: IconSvgElement, displayName: string, opticalClass?: string) {
  function WrappedIcon({
    className,
    size,
    strokeWidth = 1.8,
    "aria-hidden": ariaHidden = true,
  }: HugeIconProps) {
    return (
      <HugeiconsIcon
        icon={icon}
        size={size}
        strokeWidth={strokeWidth}
        aria-hidden={ariaHidden}
        className={cn("hi", opticalClass, className)}
      />
    );
  }
  WrappedIcon.displayName = displayName;
  return WrappedIcon;
}

export const ArrowRightIcon = createHugeIcon(ArrowRight01Icon, "ArrowRightIcon");
export const ArrowUpIcon = createHugeIcon(ArrowUp01Icon, "ArrowUpIcon", "hi-chevron-up");
export const ArrowDownIcon = createHugeIcon(ArrowDown01Icon, "ArrowDownIcon");
export const CommandGlyph = createHugeIcon(CommandIcon, "CommandGlyph");
export const BellIcon = createHugeIcon(Notification02Icon, "BellIcon");
export const SearchIcon = createHugeIcon(Search01Icon, "SearchIcon");
export const LockIcon = createHugeIcon(LockPasswordIcon, "LockIcon");
export const ShieldIcon = createHugeIcon(Shield01Icon, "ShieldIcon");
export const DashboardIcon = createHugeIcon(DashboardSquare01Icon, "DashboardIcon");
export const CodeGlyph = createHugeIcon(CodeIcon, "CodeGlyph");
export const TickIcon = createHugeIcon(Tick01Icon, "TickIcon");
export const CopyIcon = createHugeIcon(Copy01Icon, "CopyIcon");
export const CancelIcon = createHugeIcon(Cancel01Icon, "CancelIcon");
export const SunIcon = createHugeIcon(Sun01Icon, "SunIcon");
export const MoonIcon = createHugeIcon(Moon02Icon, "MoonIcon");
export const TranslateGlyph = createHugeIcon(TranslateIcon, "TranslateGlyph");
export const RefreshIcon = createHugeIcon(Refresh04Icon, "RefreshIcon");
export const PlayGlyph = createHugeIcon(PlayIcon, "PlayGlyph", "hi-play");
export const LayersIcon = createHugeIcon(Layers01Icon, "LayersIcon");
export const CheckCircleIcon = createHugeIcon(CheckmarkCircle02Icon, "CheckCircleIcon");
export const AddIcon = createHugeIcon(Add01Icon, "AddIcon");
export const RemoveIcon = createHugeIcon(Remove01Icon, "RemoveIcon");
export const PhoneIcon = createHugeIcon(SmartPhone01Icon, "PhoneIcon");
export const ComputerGlyph = createHugeIcon(ComputerIcon, "ComputerGlyph");
export const EyeIcon = createHugeIcon(ViewIcon, "EyeIcon");
export const EyeOffIcon = createHugeIcon(ViewOffSlashIcon, "EyeOffIcon");
export const DrawerIcon = createHugeIcon(SidebarRight01Icon, "DrawerIcon");
export const InfoIcon = createHugeIcon(InformationCircleIcon, "InfoIcon");
export const SlidersIcon = createHugeIcon(FilterHorizontalIcon, "SlidersIcon");
export const MenuIcon = createHugeIcon(Menu01Icon, "MenuIcon");
export const DownloadIcon = createHugeIcon(Download01Icon, "DownloadIcon");
export const FolderIcon = createHugeIcon(Folder01Icon, "FolderIcon");
export const FolderOpenGlyph = createHugeIcon(FolderOpenIcon, "FolderOpenGlyph");
export const FileGlyph = createHugeIcon(File01Icon, "FileGlyph");
export const FileCodeGlyph = createHugeIcon(FileCodeIcon, "FileCodeGlyph");
export const DatabaseGlyph = createHugeIcon(DatabaseIcon, "DatabaseGlyph");
