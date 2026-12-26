import type { Icon } from '@phosphor-icons/react/dist/lib/types';

/*
 * Every icon on the landing page comes from Phosphor Icons (MIT). They are imported one by one
 * from the server-safe build, so only these reach the bundle and none of them needs a context.
 */
export { ArrowCounterClockwiseIcon as Undo } from '@phosphor-icons/react/dist/ssr/ArrowCounterClockwise';
export { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
export { ArrowsInLineHorizontalIcon as Shrink } from '@phosphor-icons/react/dist/ssr/ArrowsInLineHorizontal';
export { ArrowsOutCardinalIcon as Move } from '@phosphor-icons/react/dist/ssr/ArrowsOutCardinal';
export { BarcodeIcon as Barcode } from '@phosphor-icons/react/dist/ssr/Barcode';
export { BoundingBoxIcon as BoundingBox } from '@phosphor-icons/react/dist/ssr/BoundingBox';
export { CheckIcon as Check } from '@phosphor-icons/react/dist/ssr/Check';
export { CheckSquareIcon as CheckSquare } from '@phosphor-icons/react/dist/ssr/CheckSquare';
export { CircleIcon as Circle } from '@phosphor-icons/react/dist/ssr/Circle';
export { CoinsIcon as Coins } from '@phosphor-icons/react/dist/ssr/Coins';
export { CrosshairIcon as Crosshair } from '@phosphor-icons/react/dist/ssr/Crosshair';
export { CursorClickIcon as CursorClick } from '@phosphor-icons/react/dist/ssr/CursorClick';
export { ExportIcon as Export } from '@phosphor-icons/react/dist/ssr/Export';
export { FileCsvIcon as FileCsv } from '@phosphor-icons/react/dist/ssr/FileCsv';
export { FilePdfIcon as FilePdf } from '@phosphor-icons/react/dist/ssr/FilePdf';
export { FilesIcon as Files } from '@phosphor-icons/react/dist/ssr/Files';
export { FolderOpenIcon as FolderOpen } from '@phosphor-icons/react/dist/ssr/FolderOpen';
export { GithubLogoIcon as Github } from '@phosphor-icons/react/dist/ssr/GithubLogo';
export { HandCoinsIcon as HandCoins } from '@phosphor-icons/react/dist/ssr/HandCoins';
export { HardDrivesIcon as HardDrives } from '@phosphor-icons/react/dist/ssr/HardDrives';
export { IdentificationCardIcon as IdCard } from '@phosphor-icons/react/dist/ssr/IdentificationCard';
export { LineSegmentIcon as LineSegment } from '@phosphor-icons/react/dist/ssr/LineSegment';
export { ListIcon as List } from '@phosphor-icons/react/dist/ssr/List';
export { MinusIcon as Minus } from '@phosphor-icons/react/dist/ssr/Minus';
export { PencilRulerIcon as PencilRuler } from '@phosphor-icons/react/dist/ssr/PencilRuler';
export { PlusIcon as Plus } from '@phosphor-icons/react/dist/ssr/Plus';
export { PrinterIcon as Printer } from '@phosphor-icons/react/dist/ssr/Printer';
export { QrCodeIcon as QrCode } from '@phosphor-icons/react/dist/ssr/QrCode';
export { RectangleIcon as Rectangle } from '@phosphor-icons/react/dist/ssr/Rectangle';
export { RulerIcon as Ruler } from '@phosphor-icons/react/dist/ssr/Ruler';
export { ScanIcon as Scan } from '@phosphor-icons/react/dist/ssr/Scan';
export { TranslateIcon as Translate } from '@phosphor-icons/react/dist/ssr/Translate';
export { UserCircleMinusIcon as NoAccount } from '@phosphor-icons/react/dist/ssr/UserCircleMinus';
export { WarningIcon as Warning } from '@phosphor-icons/react/dist/ssr/Warning';
export { WifiSlashIcon as Offline } from '@phosphor-icons/react/dist/ssr/WifiSlash';
export { XIcon as Cross } from '@phosphor-icons/react/dist/ssr/X';

/**
 * An icon printed with two plates. Phosphor's duotone weight draws a backing shape and a line
 * drawing as separate paths; landing.css prints the backing in the page's ink, slightly off
 * register, and lets it snap into place on hover.
 */
export function Ink({
  icon: Icon,
  size = 32,
  className,
}: {
  icon: Icon;
  size?: number;
  className?: string;
}) {
  return (
    <Icon
      size={size}
      weight="duotone"
      aria-hidden="true"
      className={className ? `lp-ink ${className}` : 'lp-ink'}
    />
  );
}
