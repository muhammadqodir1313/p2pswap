# Phase 3B → Phase 3C handoff

Phase 3C requires explicit approval. There is no Chats UI, push delivery or browser visibility implementation in Phase 3B.

## Reading a conversation

1. Use the configured database and authenticated user's `profiles/{uid}/chat_inbox` (limit ≤50). For a selected accepted conversation point-read its parent. Stop subscriptions on logout, account change and route exit.
2. For version 1, ready means `readState.through === readState.target === lastSequence`. Absent read fields mean unknown. Render a preparation state and invoke `initializeConversationReads(conversationId)` one batch at a time. Stop when ready, unauthorized, blocked, offline or the view is abandoned. Resume on explicit retry. Show errors for inconsistent data. Preserve the action ID of any interrupted send.
3. Use `fetchPrivateMessagePage(db, conversationId, beforeSequence?, pageSize=50)`. Descending sequence is canonical. Use the oldest sequence on a page as the exclusive older-page cursor. Merge by immutable message ID, retain scroll position when prepending and handle intervening new head pages. Keep any live head subscription bounded. Fetching history, metadata or notifications performs no message acknowledgment.
4. For an outgoing committed message, use `outgoingMessageReceipt(message, ownUid, conversation)` with the server-confirmed parent snapshot. The peer's readSequence covering that message means **read**. A committed message outside the cursor is **sent**. Neither state promises device delivery or human attention. Keep optimistic/in-flight sends separate.

## Acknowledging a displayed prefix

Start at the caller's latest authoritative read boundary. Advance only across contiguous rendered history that the active, visible conversation has actually displayed. A jump to the newest page with an intervening unseen gap cannot advance that prefix. Select its last incoming message; trailing own messages add no incoming ordinal. Opening a notification, fetching an older page, preloading, a hidden tab and opening a conversation alone must never mark it read. Debounce adjacent boundaries and retain one stable action ID per boundary/retry. No call is necessary for an own-message-only prefix.

Call `markConversationRead({conversationId,messageId,upToSequence,clientRequestId})`. On acknowledgment use the authoritative returned projection. Use server snapshots for the owner inbox count and peer-visible read cursor. Reconcile delayed responses with newer server snapshots; never write a local cursor/count back to Firestore. Devices sending old boundaries cannot roll back progress. Block or profile eligibility may change between display and acknowledgment. On denial preserve the last confirmed state.

## Notifications and operational dependencies

Query only the caller's notifications, e.g. newest by createdAt and limit(50), with exclusive document snapshot cursors for older pages. `private_message` notifications contain identifiers and activity time, with no message text. Resolve the linked conversation under its existing access rules. Dismissing uses `acknowledgeChatNotification(notificationId,clientRequestId)`. Keep this separate from display acknowledgment. Do not infer unread from undismissed notifications.

Review per-message notification and ordinal storage, read-operation receipt retention, quotas, per-conversation contention and delayed/failed initialization before rollout. Retention must preserve idempotency and active indexes; deleting messages/ordinals without a versioned policy breaks cursor validation. Resolve legacy channel/block compatibility, production calendar provenance and the hosting/rollback gates. Do not expose this emulator-only backend or implement UI, lessons or economic actions without approval.
