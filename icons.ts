// The names are stored, so renaming or removing one resets the projects that use it.
import { AnalyticsIcon } from "@earendil-works/elanor-icons-react/analytics";
import { ApiIcon } from "@earendil-works/elanor-icons-react/api";
import { BoltIcon } from "@earendil-works/elanor-icons-react/bolt";
import { BugReportIcon } from "@earendil-works/elanor-icons-react/bug-report";
import { CloudIcon } from "@earendil-works/elanor-icons-react/cloud";
import { CodeIcon } from "@earendil-works/elanor-icons-react/code";
import { DatabaseIcon } from "@earendil-works/elanor-icons-react/database";
import { DescriptionIcon } from "@earendil-works/elanor-icons-react/description";
import { DirectionsCarIcon } from "@earendil-works/elanor-icons-react/directions-car";
import { DnsIcon } from "@earendil-works/elanor-icons-react/dns";
import { EcoIcon } from "@earendil-works/elanor-icons-react/eco";
import { ExtensionIcon } from "@earendil-works/elanor-icons-react/extension";
import { FavoriteIcon } from "@earendil-works/elanor-icons-react/favorite";
import { GroupIcon } from "@earendil-works/elanor-icons-react/group";
import { HomeIcon } from "@earendil-works/elanor-icons-react/home";
import { Inventory2Icon } from "@earendil-works/elanor-icons-react/inventory-2";
import { KeyIcon } from "@earendil-works/elanor-icons-react/key";
import { LocalShippingIcon } from "@earendil-works/elanor-icons-react/local-shipping";
import { MenuBookIcon } from "@earendil-works/elanor-icons-react/menu-book";
import { MusicNoteIcon } from "@earendil-works/elanor-icons-react/music-note";
import { PaletteIcon } from "@earendil-works/elanor-icons-react/palette";
import { PaymentsIcon } from "@earendil-works/elanor-icons-react/payments";
import { PetsIcon } from "@earendil-works/elanor-icons-react/pets";
import { PhotoCameraIcon } from "@earendil-works/elanor-icons-react/photo-camera";
import { PublicIcon } from "@earendil-works/elanor-icons-react/public";
import { ReceiptLongIcon } from "@earendil-works/elanor-icons-react/receipt-long";
import { RocketLaunchIcon } from "@earendil-works/elanor-icons-react/rocket-launch";
import { SchoolIcon } from "@earendil-works/elanor-icons-react/school";
import { ScienceIcon } from "@earendil-works/elanor-icons-react/science";
import { SellIcon } from "@earendil-works/elanor-icons-react/sell";
import { ShieldIcon } from "@earendil-works/elanor-icons-react/shield";
import { ShoppingCartIcon } from "@earendil-works/elanor-icons-react/shopping-cart";
import { SmartToyIcon } from "@earendil-works/elanor-icons-react/smart-toy";
import { SportsEsportsIcon } from "@earendil-works/elanor-icons-react/sports-esports";
import { StarIcon } from "@earendil-works/elanor-icons-react/star";
import { StorefrontIcon } from "@earendil-works/elanor-icons-react/storefront";
import { TerminalIcon } from "@earendil-works/elanor-icons-react/terminal";
import { TwoWheelerIcon } from "@earendil-works/elanor-icons-react/two-wheeler";
import { WarehouseIcon } from "@earendil-works/elanor-icons-react/warehouse";
import { WorkIcon } from "@earendil-works/elanor-icons-react/work";

export const ICONS = {
	code: CodeIcon,
	terminal: TerminalIcon,
	database: DatabaseIcon,
	server: DnsIcon,
	cloud: CloudIcon,
	api: ApiIcon,
	extension: ExtensionIcon,
	bug: BugReportIcon,
	robot: SmartToyIcon,
	science: ScienceIcon,
	rocket: RocketLaunchIcon,
	bolt: BoltIcon,
	cart: ShoppingCartIcon,
	store: StorefrontIcon,
	box: Inventory2Icon,
	warehouse: WarehouseIcon,
	truck: LocalShippingIcon,
	tag: SellIcon,
	money: PaymentsIcon,
	receipt: ReceiptLongIcon,
	chart: AnalyticsIcon,
	motorcycle: TwoWheelerIcon,
	car: DirectionsCarIcon,
	home: HomeIcon,
	work: WorkIcon,
	school: SchoolIcon,
	book: MenuBookIcon,
	document: DescriptionIcon,
	palette: PaletteIcon,
	camera: PhotoCameraIcon,
	music: MusicNoteIcon,
	game: SportsEsportsIcon,
	globe: PublicIcon,
	people: GroupIcon,
	shield: ShieldIcon,
	key: KeyIcon,
	heart: FavoriteIcon,
	star: StarIcon,
	paw: PetsIcon,
	leaf: EcoIcon,
} as const;

export type IconName = keyof typeof ICONS;
