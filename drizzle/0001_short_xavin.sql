CREATE TABLE `daily_stats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`date` varchar(10) NOT NULL,
	`totalSignals` int NOT NULL DEFAULT 0,
	`wins` int NOT NULL DEFAULT 0,
	`losses` int NOT NULL DEFAULT 0,
	`draws` int NOT NULL DEFAULT 0,
	`winRate` decimal(5,2) DEFAULT '0',
	`martingaleWins` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `daily_stats_id` PRIMARY KEY(`id`),
	CONSTRAINT `daily_stats_date_unique` UNIQUE(`date`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` enum('TEXT','BANNER','LINK','SIGNAL_RESULT') NOT NULL,
	`content` text NOT NULL,
	`imageUrl` text,
	`linkUrl` text,
	`telegramMessageId` varchar(64),
	`sentBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(64) NOT NULL,
	`value` text NOT NULL,
	`description` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `settings_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `signals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pair` varchar(20) NOT NULL,
	`direction` enum('CALL','PUT') NOT NULL,
	`timeframe` varchar(10) NOT NULL,
	`entryPrice` decimal(20,8) NOT NULL,
	`expirationMinutes` int NOT NULL DEFAULT 5,
	`result` enum('PENDING','WIN','LOSS','DRAW') NOT NULL DEFAULT 'PENDING',
	`closePrice` decimal(20,8),
	`martingaleLevel` int NOT NULL DEFAULT 0,
	`rsiValue` decimal(10,4),
	`macdValue` decimal(20,8),
	`macdSignal` decimal(20,8),
	`telegramMessageId` varchar(64),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp NOT NULL,
	`resultCheckedAt` timestamp,
	CONSTRAINT `signals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trading_pairs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`symbol` varchar(20) NOT NULL,
	`displayName` varchar(50) NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `trading_pairs_id` PRIMARY KEY(`id`),
	CONSTRAINT `trading_pairs_symbol_unique` UNIQUE(`symbol`)
);
--> statement-breakpoint
ALTER TABLE `messages` ADD CONSTRAINT `messages_sentBy_users_id_fk` FOREIGN KEY (`sentBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;