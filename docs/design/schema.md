# MongoDB Schema & Indexes – HT_QLTD

Tham chiếu [PRD.md](../PRD.md) §9 và [api.md](./api.md) §2.

## Collections

### `users`
- `_id` (ObjectId)
- `email` (String, lowercase, unique index)
- `passwordHash` (String, BCrypt)
- `fullName`, `phoneNumber`, `avatarUrl` (String)
- `role` (`CANDIDATE | EMPLOYER | ADMIN`)
- `status` (`ACTIVE | LOCKED`)
- `dateOfBirth` (LocalDate), `address`, `summary` (String)
- `deleted` (boolean), `deletedAt` (Instant), `createdAt` (Instant), `updatedAt` (Instant)

### `companies`
- `_id`, `name`, `logoUrl`, `backgroundImage`, `description`, `address`, `provinceId`, `provinceName`, `phoneNumber`, `email`, `website`, `size`
- `ownerIds` (`List<String>`) — index
- `status` (`PENDING | ACTIVE | SUSPENDED`) — index
- `viewCount` (long)
- `deleted`, `deletedAt`, `createdAt`, `updatedAt`

### `occupations` & `provinces`
- `_id`, `name`, `code` (unique index), `active` (boolean)

### `job_postings`
- `_id`, `companyId`, `companyName`, `companyLogoUrl`, `companyActive` (boolean — đồng bộ theo trạng thái công ty)
- `createdBy` (userId)
- `occupationId`, `occupationName`, `provinceId`, `provinceName`, `address`
- `title`, `searchText` (lowercase không dấu của `title + companyName + occupationName`)
- `salaryMin`, `salaryMax` (Long, VNĐ), `salaryNegotiable` (boolean)
- `description`, `requirement`, `benefit`, `workingTime`
- `employmentType`, `experience`, `hiringQuota` (int), `expiryDate` (LocalDate)
- `status` (`DRAFT | OPEN | HIDDEN | CLOSED | EXPIRED`), `hiddenReason`
- `viewCount` (long), `applicationCount` (long)
- `deleted`, `deletedAt`, `createdAt`, `updatedAt`
- Indexes: `{status: 1, expiryDate: 1, companyActive: 1, deleted: 1}`, `{companyId: 1}`, `{occupationId: 1}`, `{provinceId: 1}`, `{createdAt: -1}`, `{salaryMax: -1}`

### `cvs`
- `_id`, `userId` (index), `name`, `fullName`, `email`, `phone`, `address`, `desiredPosition`, `occupationId`, `occupationName`, `careerObjective`
- `educations[]` (`school`, `major`, `from`, `to`, `description`)
- `experiences[]` (`company`, `position`, `from`, `to`, `description`)
- `skills[]`, `certificates[]`
- `deleted`, `deletedAt`, `createdAt`, `updatedAt`

### `applications`
- `_id`, `candidateId`, `jobId`, `companyId`, `jobTitle`, `companyName`, `companyLogoUrl`
- `candidateName`, `candidateEmail`, `candidatePhone`
- `cvId`, `cvName`, `cvSnapshot` (embedded `CvSnapshot`)
- `coverLetter`, `status` (`ApplicationStatus`)
- `statusHistory[]` (`from`, `to`, `changedBy`, `changedByName`, `note`, `changedAt`)
- `deleted`, `deletedAt`, `createdAt`, `updatedAt`
- Indexes: unique `{candidateId: 1, jobId: 1}`, `{jobId: 1, status: 1}`, `{companyId: 1, createdAt: -1}`

### `saved_jobs`
- `_id`, `userId`, `jobId`, `createdAt`
- Unique index: `{userId: 1, jobId: 1}`

### `followed_companies`
- `_id`, `userId`, `companyId`, `createdAt`
- Unique index: `{userId: 1, companyId: 1}`

### `notifications`
- `_id`, `userId`, `type`, `title`, `content`, `link`, `read` (boolean), `deleted`, `deletedAt`, `createdAt`, `updatedAt`
- Index: `{userId: 1, read: 1, createdAt: -1}`

### `audit_logs`
- `_id`, `actorId`, `actorName`, `action`, `targetType`, `targetId`, `detail`, `createdAt`
- Index: `{createdAt: -1}`
