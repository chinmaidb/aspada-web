/**
* This file was @generated using pocketbase-typegen
*/

import type PocketBase from 'pocketbase'
import type { RecordService } from 'pocketbase'

export const Collections = {
	Authorigins: "_authOrigins",
	Externalauths: "_externalAuths",
	Mfas: "_mfas",
	Otps: "_otps",
	Superusers: "_superusers",
	Agents: "agents",
	Attachments: "attachments",
	ChatCache: "chat_cache",
	ChatLogs: "chat_logs",
	Companies: "companies",
	Documents: "documents",
	LeadActivities: "leadActivities",
	Leads: "leads",
	Metadata: "metadata",
	Parties: "parties",
	Posts: "posts",
	Processes: "processes",
	Projects: "projects",
	Socials: "socials",
	TaskActivities: "task_activities",
	TaskAssignees: "task_assignees",
	TaskChecklists: "task_checklists",
	TaskComments: "task_comments",
	TaskLabels: "task_labels",
	TaskWatchers: "task_watchers",
	Tasks: "tasks",
	Testimonials: "testimonials",
	Users: "users",
	Ventures: "ventures",
	VoucherItems: "voucher_items",
	Vouchers: "vouchers",
} as const
export type Collections = typeof Collections[keyof typeof Collections]

// Alias types for improved usability
export type IsoDateString = string
export type IsoAutoDateString = string & { readonly autodate: unique symbol }
export type RecordIdString = string
export type FileNameString = string & { readonly filename: unique symbol }
export type HTMLString = string

export type GeoPoint = {
	lon: number
	lat: number
}

type ExpandType<T> = unknown extends T
	? T extends unknown
		? { expand?: unknown }
		: { expand: T }
	: { expand: T }

// System fields
export type BaseSystemFields<T = unknown> = {
	id: RecordIdString
	collectionId: string
	collectionName: Collections
} & ExpandType<T>

export type AuthSystemFields<T = unknown> = {
	email: string
	emailVisibility: boolean
	username: string
	verified: boolean
} & BaseSystemFields<T>

// Record types for each collection

export type AuthoriginsRecord = {
	collectionRef: string
	created: IsoAutoDateString
	fingerprint: string
	id: string
	recordRef: string
	updated: IsoAutoDateString
}

export type ExternalauthsRecord = {
	collectionRef: string
	created: IsoAutoDateString
	id: string
	provider: string
	providerId: string
	recordRef: string
	updated: IsoAutoDateString
}

export type MfasRecord = {
	collectionRef: string
	created: IsoAutoDateString
	id: string
	method: string
	recordRef: string
	updated: IsoAutoDateString
}

export type OtpsRecord = {
	collectionRef: string
	created: IsoAutoDateString
	id: string
	password: string
	recordRef: string
	sentTo?: string
	updated: IsoAutoDateString
}

export type SuperusersRecord = {
	created: IsoAutoDateString
	email: string
	emailVisibility?: boolean
	id: string
	password: string
	tokenKey: string
	updated: IsoAutoDateString
	verified?: boolean
}

export const AgentsRoleOptions = {
	"Admin": "Admin",
	"Agent": "Agent",
	"Manager": "Manager",
} as const
export type AgentsRoleOptions = typeof AgentsRoleOptions[keyof typeof AgentsRoleOptions]
export type AgentsRecord = {
	contactPhone: string
	created: IsoAutoDateString
	displayName?: string
	id: string
	isActive?: boolean
	role?: AgentsRoleOptions
	staffUser?: RecordIdString
	updated: IsoAutoDateString
}

export type AttachmentsRecord = {
	attachment: FileNameString
	created: IsoAutoDateString
	id: string
	title: string
	updated: IsoAutoDateString
}

export type ChatCacheRecord<Tembedding = unknown> = {
	answer?: string
	created: IsoAutoDateString
	embedding?: null | Tembedding
	helpful_count?: number
	hitCount?: number
	id: string
	isSemantic?: boolean
	question?: string
	unhelpful_count?: number
	updated: IsoAutoDateString
}

export const ChatLogsRoleOptions = {
	"user": "user",
	"model": "model",
} as const
export type ChatLogsRoleOptions = typeof ChatLogsRoleOptions[keyof typeof ChatLogsRoleOptions]
export type ChatLogsRecord<Tmetadata = unknown> = {
	content?: string
	created: IsoAutoDateString
	id: string
	metadata?: null | Tmetadata
	role?: ChatLogsRoleOptions
	sessionId?: string
	updated: IsoAutoDateString
}

export type CompaniesRecord = {
	addressLine1?: string
	city?: string
	companyAlternatePhone1?: string
	companyAlternatePhone2?: string
	companyFacebook?: string
	companyInsta?: string
	companyMainEmail?: string
	companyMainPhone?: string
	companyName: string
	companyYoutube?: string
	created: IsoAutoDateString
	id: string
	pincode?: string
	state?: string
	updated: IsoAutoDateString
}

export type DocumentsRecord = {
	attachments?: FileNameString[]
	created: IsoAutoDateString
	id: string
	slug: string
	step?: RecordIdString
	title: string
	updated: IsoAutoDateString
}

export const LeadActivitiesContactTypeOptions = {
	"Call": "Call",
	"Whatsapp": "Whatsapp",
	"Email": "Email",
	"Site Visit": "Site Visit",
	"Note": "Note",
} as const
export type LeadActivitiesContactTypeOptions = typeof LeadActivitiesContactTypeOptions[keyof typeof LeadActivitiesContactTypeOptions]
export type LeadActivitiesRecord = {
	completedAt?: string
	contactType?: LeadActivitiesContactTypeOptions
	created: IsoAutoDateString
	createdBy?: RecordIdString
	id: string
	lead?: RecordIdString
	note?: string
	scheduledAt?: string
	updated: IsoAutoDateString
}

export const LeadsStatusOptions = {
	"New": "New",
	"Contacted": "Contacted",
	"Qualified": "Qualified",
	"Site Visit": "Site Visit",
	"Negotiation": "Negotiation",
	"Closed": "Closed",
	"Lost": "Lost",
} as const
export type LeadsStatusOptions = typeof LeadsStatusOptions[keyof typeof LeadsStatusOptions]

export const LeadsSourceOptions = {
	"aspadaChat": "aspadaChat",
	"aspadaForms": "aspadaForms",
	"website": "website",
	"referral": "referral",
	"portal": "portal",
	"ads": "ads",
	"walkin": "walkin",
} as const
export type LeadsSourceOptions = typeof LeadsSourceOptions[keyof typeof LeadsSourceOptions]
export type LeadsRecord = {
	assignedAgent?: RecordIdString
	budgetMax?: number
	budgetMin?: number
	contactEmail?: string
	contactNo?: string
	created: IsoAutoDateString
	fullName?: string
	id: string
	interest?: string
	preferredLocation?: string
	source?: LeadsSourceOptions
	status?: LeadsStatusOptions
	updated: IsoAutoDateString
}

export const MetadataCategoryTypeOptions = {
	"amenity": "amenity",
	"postCategory": "postCategory",
	"tag": "tag",
	"specification": "specification",
	"statsSettings": "statsSettings",
	"contactSettings": "contactSettings",
	"gallery": "gallery",
} as const
export type MetadataCategoryTypeOptions = typeof MetadataCategoryTypeOptions[keyof typeof MetadataCategoryTypeOptions]
export type MetadataRecord = {
	attachments?: RecordIdString[]
	categoryType?: MetadataCategoryTypeOptions
	id: string
	showInTiles?: boolean
	summary?: string
	title: string
}

export const PartiesKindOptions = {
	"customer": "customer",
	"supplier": "supplier",
} as const
export type PartiesKindOptions = typeof PartiesKindOptions[keyof typeof PartiesKindOptions]
export type PartiesRecord = {
	addressLine1?: string
	addressLine2?: string
	city?: string
	contactPerson?: string
	country?: string
	created: IsoAutoDateString
	createdBy?: RecordIdString
	email?: string
	/** Optional GSTIN. Validate format and uniqueness in backend if supplied. */
	gstin?: string
	id: string
	/** Inactive parties should not be selectable for new vouchers. */
	isActive?: boolean
	/** Determines which voucher type can reference this party. */
	kind: PartiesKindOptions
	/** Customer or supplier legal/business name. */
	name: string
	notes?: string
	/** Optional PAN. Validate format in backend if supplied. */
	pan?: string
	phone?: string
	pincode?: string
	state?: string
	updated: IsoAutoDateString
}

export const PostsIsPublishedOptions = {
	"draft": "draft",
	"published": "published",
} as const
export type PostsIsPublishedOptions = typeof PostsIsPublishedOptions[keyof typeof PostsIsPublishedOptions]
export type PostsRecord = {
	category?: RecordIdString[]
	content?: HTMLString
	created: IsoAutoDateString
	featuredImage?: RecordIdString
	id: string
	isPublished?: PostsIsPublishedOptions
	title: string
	updated: IsoAutoDateString
}

export const ProcessesStatusOptions = {
	"todo": "todo",
	"in_progress": "in_progress",
	"review": "review",
	"done": "done",
} as const
export type ProcessesStatusOptions = typeof ProcessesStatusOptions[keyof typeof ProcessesStatusOptions]
export type ProcessesRecord = {
	created: IsoAutoDateString
	id: string
	parent?: RecordIdString
	project?: RecordIdString
	sequence?: number
	status?: ProcessesStatusOptions
	title?: string
	updated: IsoAutoDateString
}

export const ProjectsCategoryOptions = {
	"residential": "residential",
	"commercial": "commercial",
	"plots": "plots",
} as const
export type ProjectsCategoryOptions = typeof ProjectsCategoryOptions[keyof typeof ProjectsCategoryOptions]

export const ProjectsStatusOptions = {
	"upcoming": "upcoming",
	"completed": "completed",
	"ongoing": "ongoing",
} as const
export type ProjectsStatusOptions = typeof ProjectsStatusOptions[keyof typeof ProjectsStatusOptions]
export type ProjectsRecord = {
	addressLine1?: string
	brochure?: RecordIdString
	category?: ProjectsCategoryOptions
	city?: string
	coverImage?: RecordIdString
	coverVideo?: RecordIdString
	created: IsoAutoDateString
	description?: HTMLString
	district?: string
	id: string
	location?: GeoPoint
	pincode?: string
	projectDetails?: RecordIdString[]
	slug?: string
	socials?: RecordIdString[]
	state?: string
	status?: ProjectsStatusOptions
	title: string
	updated: IsoAutoDateString
}

export const SocialsShareUrlTypeOptions = {
	"instagram": "instagram",
	"facebook": "facebook",
	"youtube": "youtube",
} as const
export type SocialsShareUrlTypeOptions = typeof SocialsShareUrlTypeOptions[keyof typeof SocialsShareUrlTypeOptions]
export type SocialsRecord = {
	created: IsoAutoDateString
	id: string
	shareUrl?: string
	shareUrlType?: SocialsShareUrlTypeOptions
	title: string
	updated: IsoAutoDateString
}

export const TaskActivitiesActivityTypeOptions = {
	"created": "created",
	"assigned": "assigned",
	"unassigned": "unassigned",
	"status_changed": "status_changed",
	"priority_changed": "priority_changed",
	"due_date_changed": "due_date_changed",
	"completed": "completed",
	"reopened": "reopened",
} as const
export type TaskActivitiesActivityTypeOptions = typeof TaskActivitiesActivityTypeOptions[keyof typeof TaskActivitiesActivityTypeOptions]
export type TaskActivitiesRecord<TnewValue = unknown, ToldValue = unknown> = {
	activityType?: TaskActivitiesActivityTypeOptions
	actor?: RecordIdString
	created: IsoAutoDateString
	description?: HTMLString
	id: string
	newValue?: null | TnewValue
	oldValue?: null | ToldValue
	task?: RecordIdString
	updated: IsoAutoDateString
}

export const TaskAssigneesAssignmentStatusOptions = {
	"active": "active",
	"removed": "removed",
} as const
export type TaskAssigneesAssignmentStatusOptions = typeof TaskAssigneesAssignmentStatusOptions[keyof typeof TaskAssigneesAssignmentStatusOptions]
export type TaskAssigneesRecord = {
	assignedBy?: RecordIdString
	assignmentStatus?: TaskAssigneesAssignmentStatusOptions
	created: IsoAutoDateString
	id: string
	task: RecordIdString
	updated: IsoAutoDateString
	user: RecordIdString
}

export type TaskChecklistsRecord = {
	completedAt?: IsoDateString
	completedBy?: RecordIdString
	created: IsoAutoDateString
	createdBy?: RecordIdString
	description?: HTMLString
	id: string
	isCompleted?: boolean
	position?: number
	task: RecordIdString
	title: string
	updated: IsoAutoDateString
}

export type TaskCommentsRecord = {
	attachments?: RecordIdString[]
	created: IsoAutoDateString
	id: string
	message?: HTMLString
	parentComment?: RecordIdString
	sender: RecordIdString
	task: RecordIdString
	updated: IsoAutoDateString
}

export type TaskLabelsRecord = {
	color?: string
	created: IsoAutoDateString
	description?: string
	id: string
	name: string
	updated: IsoAutoDateString
}

export type TaskWatchersRecord = {
	addedBy?: RecordIdString
	created: IsoAutoDateString
	id: string
	task?: RecordIdString
	updated: IsoAutoDateString
	user?: RecordIdString
}

export const TasksTaskStatusOptions = {
	"backlog": "backlog",
	"todo": "todo",
	"in_progress": "in_progress",
	"review": "review",
	"locked": "locked",
	"done": "done",
	"cancelled": "cancelled",
} as const
export type TasksTaskStatusOptions = typeof TasksTaskStatusOptions[keyof typeof TasksTaskStatusOptions]

export const TasksPriorityOptions = {
	"low": "low",
	"medium": "medium",
	"high": "high",
	"urgent": "urgent",
} as const
export type TasksPriorityOptions = typeof TasksPriorityOptions[keyof typeof TasksPriorityOptions]
export type TasksRecord = {
	completedAt?: IsoDateString
	created: IsoAutoDateString
	createdBy?: RecordIdString
	description?: HTMLString
	dueDate?: IsoDateString
	id: string
	isArchived?: boolean
	labels?: RecordIdString[]
	parentTask?: RecordIdString
	position?: number
	priority?: TasksPriorityOptions
	project?: RecordIdString
	startDate?: IsoDateString
	taskStatus?: TasksTaskStatusOptions
	/** Please enter a task title */
	title: string
	updated: IsoAutoDateString
	voucher?: RecordIdString
}

export const TestimonialsTitleOptions = {
	"Mr": "Mr",
	"Ms": "Ms",
	"Mrs": "Mrs",
} as const
export type TestimonialsTitleOptions = typeof TestimonialsTitleOptions[keyof typeof TestimonialsTitleOptions]

export const TestimonialsSourceOptions = {
	"web": "web",
	"email": "email",
	"twitter": "twitter",
	"facebook": "facebook",
} as const
export type TestimonialsSourceOptions = typeof TestimonialsSourceOptions[keyof typeof TestimonialsSourceOptions]
export type TestimonialsRecord = {
	attachments?: FileNameString[]
	authorName: string
	authorRole?: string
	content?: HTMLString
	created: IsoAutoDateString
	id: string
	project?: RecordIdString
	rating?: number
	source?: TestimonialsSourceOptions
	title?: TestimonialsTitleOptions
	updated: IsoAutoDateString
}

export const UsersRoleOptions = {
	"admin": "admin",
	"staff": "staff",
} as const
export type UsersRoleOptions = typeof UsersRoleOptions[keyof typeof UsersRoleOptions]

export const UsersFeatureOptions = {
	"website": "website",
	"blog": "blog",
	"crm": "crm",
	"dms": "dms",
	"tms": "tms",
	"vms": "vms",
} as const
export type UsersFeatureOptions = typeof UsersFeatureOptions[keyof typeof UsersFeatureOptions]
export type UsersRecord = {
	avatar?: FileNameString
	created: IsoAutoDateString
	email: string
	emailVisibility?: boolean
	feature?: UsersFeatureOptions[]
	id: string
	name?: string
	password: string
	role?: UsersRoleOptions
	tokenKey: string
	updated: IsoAutoDateString
	verified?: boolean
}

export type VenturesRecord = {
	created: IsoAutoDateString
	id: string
	slug: string
	title: string
	updated: IsoAutoDateString
}

export const VoucherItemsCategoryOptions = {
	"customer_payment": "customer_payment",
	"customer_advance": "customer_advance",
	"project_milestone": "project_milestone",
	"refund_received": "refund_received",
	"other_income": "other_income",
	"material_purchase": "material_purchase",
	"labour": "labour",
	"contractor": "contractor",
	"transportation": "transportation",
	"equipment": "equipment",
	"utilities": "utilities",
	"office_expense": "office_expense",
	"travel": "travel",
	"maintenance": "maintenance",
	"other_expense": "other_expense",
} as const
export type VoucherItemsCategoryOptions = typeof VoucherItemsCategoryOptions[keyof typeof VoucherItemsCategoryOptions]
export type VoucherItemsRecord = {
	category: VoucherItemsCategoryOptions
	created: IsoAutoDateString
	description: string
	id: string
	/** Backend-calculated line total in minor currency units. */
	lineTotalMinor?: number
	/** Must be greater than zero; validated by backend. */
	quantity: number
	sortOrder?: number
	unit?: string
	/** Unit price in minor currency units (INR paise). */
	unitPriceMinor: number
	updated: IsoAutoDateString
	voucher: RecordIdString
}

export const VouchersVoucherTypeOptions = {
	"receipt": "receipt",
	"payment": "payment",
} as const
export type VouchersVoucherTypeOptions = typeof VouchersVoucherTypeOptions[keyof typeof VouchersVoucherTypeOptions]

export const VouchersPaymentModeOptions = {
	"cash": "cash",
	"upi": "upi",
	"bank_transfer": "bank_transfer",
	"cheque": "cheque",
	"card": "card",
	"other": "other",
} as const
export type VouchersPaymentModeOptions = typeof VouchersPaymentModeOptions[keyof typeof VouchersPaymentModeOptions]

export const VouchersStatusOptions = {
	"draft": "draft",
	"posted": "posted",
	"cancelled": "cancelled",
} as const
export type VouchersStatusOptions = typeof VouchersStatusOptions[keyof typeof VouchersStatusOptions]
export type VouchersRecord = {
	/** Receipt, invoice, or payment proof. */
	attachments?: FileNameString[]
	cancellationReason?: string
	cancelledAt?: IsoDateString
	/** PocketBase user account responsible for this action. */
	cancelledBy?: RecordIdString
	created: IsoAutoDateString
	/** PocketBase user account responsible for this action. */
	createdBy?: RecordIdString
	/** ISO 4217 code; use INR for Indian Rupees. */
	currencyCode: string
	/** Set by backend when assigning the final voucher number. */
	financialYear?: string
	id: string
	narration?: string
	party?: RecordIdString
	partyName: string
	partyPhone?: string
	paymentMode?: VouchersPaymentModeOptions
	/** UTR, cheque number, transaction ID, etc. */
	paymentReference?: string
	postedAt?: IsoDateString
	/** PocketBase user account responsible for this action. */
	postedBy?: RecordIdString
	project?: RecordIdString
	/** Assigned atomically by backend when posting/numbering. */
	sequence?: number
	status: VouchersStatusOptions
	/** Backend-calculated total in minor currency units (INR paise). */
	totalAmountMinor?: number
	updated: IsoAutoDateString
	voucherDate: IsoDateString
	/** Generated by trusted backend logic; leave blank on initial draft creation. */
	voucherNo?: string
	voucherType: VouchersVoucherTypeOptions
}

// Response types include system fields and match responses from the PocketBase API
export type AuthoriginsResponse<Texpand = unknown> = Required<AuthoriginsRecord> & BaseSystemFields<Texpand>
export type ExternalauthsResponse<Texpand = unknown> = Required<ExternalauthsRecord> & BaseSystemFields<Texpand>
export type MfasResponse<Texpand = unknown> = Required<MfasRecord> & BaseSystemFields<Texpand>
export type OtpsResponse<Texpand = unknown> = Required<OtpsRecord> & BaseSystemFields<Texpand>
export type SuperusersResponse<Texpand = unknown> = Required<SuperusersRecord> & AuthSystemFields<Texpand>
export type AgentsResponse<Texpand = unknown> = Required<AgentsRecord> & BaseSystemFields<Texpand>
export type AttachmentsResponse<Texpand = unknown> = Required<AttachmentsRecord> & BaseSystemFields<Texpand>
export type ChatCacheResponse<Tembedding = unknown, Texpand = unknown> = Required<ChatCacheRecord<Tembedding>> & BaseSystemFields<Texpand>
export type ChatLogsResponse<Tmetadata = unknown, Texpand = unknown> = Required<ChatLogsRecord<Tmetadata>> & BaseSystemFields<Texpand>
export type CompaniesResponse<Texpand = unknown> = Required<CompaniesRecord> & BaseSystemFields<Texpand>
export type DocumentsResponse<Texpand = unknown> = Required<DocumentsRecord> & BaseSystemFields<Texpand>
export type LeadActivitiesResponse<Texpand = unknown> = Required<LeadActivitiesRecord> & BaseSystemFields<Texpand>
export type LeadsResponse<Texpand = unknown> = Required<LeadsRecord> & BaseSystemFields<Texpand>
export type MetadataResponse<Texpand = unknown> = Required<MetadataRecord> & BaseSystemFields<Texpand>
export type PartiesResponse<Texpand = unknown> = Required<PartiesRecord> & BaseSystemFields<Texpand>
export type PostsResponse<Texpand = unknown> = Required<PostsRecord> & BaseSystemFields<Texpand>
export type ProcessesResponse<Texpand = unknown> = Required<ProcessesRecord> & BaseSystemFields<Texpand>
export type ProjectsResponse<Texpand = unknown> = Required<ProjectsRecord> & BaseSystemFields<Texpand>
export type SocialsResponse<Texpand = unknown> = Required<SocialsRecord> & BaseSystemFields<Texpand>
export type TaskActivitiesResponse<TnewValue = unknown, ToldValue = unknown, Texpand = unknown> = Required<TaskActivitiesRecord<TnewValue, ToldValue>> & BaseSystemFields<Texpand>
export type TaskAssigneesResponse<Texpand = unknown> = Required<TaskAssigneesRecord> & BaseSystemFields<Texpand>
export type TaskChecklistsResponse<Texpand = unknown> = Required<TaskChecklistsRecord> & BaseSystemFields<Texpand>
export type TaskCommentsResponse<Texpand = unknown> = Required<TaskCommentsRecord> & BaseSystemFields<Texpand>
export type TaskLabelsResponse<Texpand = unknown> = Required<TaskLabelsRecord> & BaseSystemFields<Texpand>
export type TaskWatchersResponse<Texpand = unknown> = Required<TaskWatchersRecord> & BaseSystemFields<Texpand>
export type TasksResponse<Texpand = unknown> = Required<TasksRecord> & BaseSystemFields<Texpand>
export type TestimonialsResponse<Texpand = unknown> = Required<TestimonialsRecord> & BaseSystemFields<Texpand>
export type UsersResponse<Texpand = unknown> = Required<UsersRecord> & AuthSystemFields<Texpand>
export type VenturesResponse<Texpand = unknown> = Required<VenturesRecord> & BaseSystemFields<Texpand>
export type VoucherItemsResponse<Texpand = unknown> = Required<VoucherItemsRecord> & BaseSystemFields<Texpand>
export type VouchersResponse<Texpand = unknown> = Required<VouchersRecord> & BaseSystemFields<Texpand>

// Types containing all Records and Responses, useful for creating typing helper functions

export type CollectionRecords = {
	_authOrigins: AuthoriginsRecord
	_externalAuths: ExternalauthsRecord
	_mfas: MfasRecord
	_otps: OtpsRecord
	_superusers: SuperusersRecord
	agents: AgentsRecord
	attachments: AttachmentsRecord
	chat_cache: ChatCacheRecord
	chat_logs: ChatLogsRecord
	companies: CompaniesRecord
	documents: DocumentsRecord
	leadActivities: LeadActivitiesRecord
	leads: LeadsRecord
	metadata: MetadataRecord
	parties: PartiesRecord
	posts: PostsRecord
	processes: ProcessesRecord
	projects: ProjectsRecord
	socials: SocialsRecord
	task_activities: TaskActivitiesRecord
	task_assignees: TaskAssigneesRecord
	task_checklists: TaskChecklistsRecord
	task_comments: TaskCommentsRecord
	task_labels: TaskLabelsRecord
	task_watchers: TaskWatchersRecord
	tasks: TasksRecord
	testimonials: TestimonialsRecord
	users: UsersRecord
	ventures: VenturesRecord
	voucher_items: VoucherItemsRecord
	vouchers: VouchersRecord
}

export type CollectionResponses = {
	_authOrigins: AuthoriginsResponse
	_externalAuths: ExternalauthsResponse
	_mfas: MfasResponse
	_otps: OtpsResponse
	_superusers: SuperusersResponse
	agents: AgentsResponse
	attachments: AttachmentsResponse
	chat_cache: ChatCacheResponse
	chat_logs: ChatLogsResponse
	companies: CompaniesResponse
	documents: DocumentsResponse
	leadActivities: LeadActivitiesResponse
	leads: LeadsResponse
	metadata: MetadataResponse
	parties: PartiesResponse
	posts: PostsResponse
	processes: ProcessesResponse
	projects: ProjectsResponse
	socials: SocialsResponse
	task_activities: TaskActivitiesResponse
	task_assignees: TaskAssigneesResponse
	task_checklists: TaskChecklistsResponse
	task_comments: TaskCommentsResponse
	task_labels: TaskLabelsResponse
	task_watchers: TaskWatchersResponse
	tasks: TasksResponse
	testimonials: TestimonialsResponse
	users: UsersResponse
	ventures: VenturesResponse
	voucher_items: VoucherItemsResponse
	vouchers: VouchersResponse
}

// Utility types for create/update operations

type ProcessCreateAndUpdateFields<T> = Omit<{
	// Omit AutoDate fields
	[K in keyof T as Extract<T[K], IsoAutoDateString> extends never ? K : never]: 
		// Convert FileNameString to File
		T[K] extends infer U ? 
			U extends (FileNameString | FileNameString[]) ? 
				U extends any[] ? File[] : File 
			: U
		: never
}, 'id'>

// Create type for Auth collections
export type CreateAuth<T> = {
	id?: RecordIdString
	email: string
	emailVisibility?: boolean
	password: string
	passwordConfirm: string
	verified?: boolean
} & ProcessCreateAndUpdateFields<T>

// Create type for Base collections
export type CreateBase<T> = {
	id?: RecordIdString
} & ProcessCreateAndUpdateFields<T>

// Update type for Auth collections
export type UpdateAuth<T> = Partial<
	Omit<ProcessCreateAndUpdateFields<T>, keyof AuthSystemFields>
> & {
	email?: string
	emailVisibility?: boolean
	oldPassword?: string
	password?: string
	passwordConfirm?: string
	verified?: boolean
}

// Update type for Base collections
export type UpdateBase<T> = Partial<
	Omit<ProcessCreateAndUpdateFields<T>, keyof BaseSystemFields>
>

// Get the correct create type for any collection
export type Create<T extends keyof CollectionResponses> =
	CollectionResponses[T] extends AuthSystemFields
		? CreateAuth<CollectionRecords[T]>
		: CreateBase<CollectionRecords[T]>

// Get the correct update type for any collection
export type Update<T extends keyof CollectionResponses> =
	CollectionResponses[T] extends AuthSystemFields
		? UpdateAuth<CollectionRecords[T]>
		: UpdateBase<CollectionRecords[T]>

// Type for usage with type asserted PocketBase instance
// https://github.com/pocketbase/js-sdk#specify-typescript-definitions

export type TypedPocketBase = {
	collection<T extends keyof CollectionResponses>(
		idOrName: T
	): RecordService<CollectionResponses[T]>
} & PocketBase
