CREATE TABLE "axis_stats" (
	"period" varchar(8) NOT NULL,
	"axis" char(2) NOT NULL,
	"first_pole_count" integer NOT NULL,
	"second_pole_count" integer NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "axis_stats_period_axis_pk" PRIMARY KEY("period","axis")
);
--> statement-breakpoint
CREATE TABLE "share_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"share_id" char(8) NOT NULL,
	"action" varchar(16) NOT NULL,
	"channel" varchar(16) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "test_results" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"share_id" char(8) NOT NULL,
	"anon_id" uuid NOT NULL,
	"question_set_version" varchar(16) NOT NULL,
	"answers" char(12) NOT NULL,
	"type_code" char(4) NOT NULL,
	"score_e" smallint NOT NULL,
	"score_s" smallint NOT NULL,
	"score_t" smallint NOT NULL,
	"score_j" smallint NOT NULL,
	"duration_ms" integer,
	"counted" boolean DEFAULT false NOT NULL,
	"exclude_reason" varchar(32),
	"ref_share_id" char(8),
	"ref_channel" varchar(16),
	"ip_hash" char(64),
	"device_class" varchar(8),
	"in_app" varchar(16),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "test_results_share_id_unique" UNIQUE("share_id"),
	CONSTRAINT "share_id_format" CHECK ("test_results"."share_id" ~ '^[A-Za-z0-9]{8}$'),
	CONSTRAINT "answers_format" CHECK ("test_results"."answers" ~ '^[AB]{12}$'),
	CONSTRAINT "type_code_valid" CHECK ("test_results"."type_code" ~ '^[EI][SN][TF][JP]$'),
	CONSTRAINT "scores_range" CHECK ("test_results"."score_e" BETWEEN 0 AND 3 AND "test_results"."score_s" BETWEEN 0 AND 3 AND "test_results"."score_t" BETWEEN 0 AND 3 AND "test_results"."score_j" BETWEEN 0 AND 3),
	CONSTRAINT "duration_range" CHECK ("test_results"."duration_ms" IS NULL OR "test_results"."duration_ms" BETWEEN 0 AND 3600000)
);
--> statement-breakpoint
CREATE TABLE "type_stats" (
	"period" varchar(8) NOT NULL,
	"type_code" char(4) NOT NULL,
	"count" integer NOT NULL,
	"ratio" numeric(5, 2) NOT NULL,
	"rank" smallint NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "type_stats_period_type_code_pk" PRIMARY KEY("period","type_code")
);
--> statement-breakpoint
ALTER TABLE "share_events" ADD CONSTRAINT "share_events_share_id_test_results_share_id_fk" FOREIGN KEY ("share_id") REFERENCES "public"."test_results"("share_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "test_results" ADD CONSTRAINT "test_results_ref_share_id_test_results_share_id_fk" FOREIGN KEY ("ref_share_id") REFERENCES "public"."test_results"("share_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "test_results_anon_id_idx" ON "test_results" USING btree ("anon_id");--> statement-breakpoint
CREATE INDEX "test_results_type_code_idx" ON "test_results" USING btree ("type_code");--> statement-breakpoint
CREATE INDEX "test_results_created_at_idx" ON "test_results" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "test_results_ip_hash_idx" ON "test_results" USING btree ("ip_hash");