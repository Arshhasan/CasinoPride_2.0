-- Booking kids metadata rollout
-- Run this in the booking database before deploying the updated booking service.

-- 1) Schema changes
ALTER TABLE `Bookings`
  ADD COLUMN IF NOT EXISTS `HasKids` TINYINT NOT NULL DEFAULT 0 AFTER `TotalGuestCount`,
  ADD COLUMN IF NOT EXISTS `NumOfKids` INT NOT NULL DEFAULT 0 AFTER `HasKids`;

-- 2) Stored procedure contract updates (apply in DB procedure definitions)
-- Update `usp_new_booking`:
--   - Add input params:
--       IN p_hasKids TINYINT,
--       IN p_numOfKids INT
--   - Persist values in insert/update:
--       HasKids = IFNULL(p_hasKids, 0)
--       NumOfKids = IFNULL(p_numOfKids, 0)
--   - Keep backward compatibility for legacy callers:
--       NumOfTeens = IFNULL(p_numOfTeens, IFNULL(p_numOfKids, 0))
--
-- Update booking read procedures to include these fields in SELECT:
--   - usp_fetch_bookings
--   - usp_get_booking_details
--   - usp_get_user_bookings
--   - usp_get_user_bookings_by_date
--
-- Add to SELECT list:
--   b.HasKids AS HasKids,
--   b.NumOfKids AS NumOfKids
