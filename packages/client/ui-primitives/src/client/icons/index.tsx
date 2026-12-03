/**
 * Shared current-color product icons. Names identify the glyph and weight;
 * rendered size remains a prop instead of part of the component name. Each
 * icon references its `dsw-icon-<glyph>-<weight>` symbol in the document icon
 * sprite that ui-theme maintains, so a theme can replace the artwork without
 * touching callers and the artwork inherits `currentColor` and CSS variables.
 */
import { ICON_ARTWORK, iconSymbolId, type IconGlyph, type IconWeight } from './artwork.ts'
import type { IconProps } from './props.ts'

export type { IconProps } from './props.ts'
export { ICON_MEDIUM_STROKE, ICON_REGULAR_STROKE, ICON_SYMBOLS, type IconSymbolId } from './artwork.ts'

export { SHIELD_OUTLINE_PATH } from './artwork.ts'

function productIcon(glyph: IconGlyph, weight: IconWeight): (props: IconProps) => React.JSX.Element {
  const { size: defaultSize, aspect: [width, height] = [1, 1] }: { size: number; aspect?: readonly [number, number] } = ICON_ARTWORK[glyph]
  const id = iconSymbolId(glyph, weight)
  return ({ size = defaultSize, className }: IconProps) => (
    <svg width={(size * width) / height} height={size} className={className} data-icon={id} aria-hidden="true">
      <use href={`#${id}`} />
    </svg>
  )
}

/** Regular theme slot for the layers-outline glyph. */
export const IconLayersOutlineRegular = productIcon('layers-outline', 'regular')

/** Medium theme slot for the layers-outline glyph. */
export const IconLayersOutlineMedium = productIcon('layers-outline', 'medium')

/** Regular theme slot for the new-chat-outline glyph. */
export const IconNewChatOutlineRegular = productIcon('new-chat-outline', 'regular')

/** Medium theme slot for the new-chat-outline glyph. */
export const IconNewChatOutlineMedium = productIcon('new-chat-outline', 'medium')

/** Regular theme slot for the search-outline glyph. */
export const IconSearchOutlineRegular = productIcon('search-outline', 'regular')

/** Medium theme slot for the search-outline glyph. */
export const IconSearchOutlineMedium = productIcon('search-outline', 'medium')

/** Regular theme slot for the eye-outline glyph. */
export const IconEyeOutlineRegular = productIcon('eye-outline', 'regular')

/** Medium theme slot for the eye-outline glyph. */
export const IconEyeOutlineMedium = productIcon('eye-outline', 'medium')

/** Regular theme slot for the eye-off-outline glyph. */
export const IconEyeOffOutlineRegular = productIcon('eye-off-outline', 'regular')

/** Medium theme slot for the eye-off-outline glyph. */
export const IconEyeOffOutlineMedium = productIcon('eye-off-outline', 'medium')

/** Regular theme slot for the globe-outline glyph. */
export const IconGlobeOutlineRegular = productIcon('globe-outline', 'regular')

/** Medium theme slot for the globe-outline glyph. */
export const IconGlobeOutlineMedium = productIcon('globe-outline', 'medium')

/** Regular theme slot for the settings-outline glyph. */
export const IconSettingsOutlineRegular = productIcon('settings-outline', 'regular')

/** Medium theme slot for the settings-outline glyph. */
export const IconSettingsOutlineMedium = productIcon('settings-outline', 'medium')

/** Regular theme slot for the panel-left-outline glyph. */
export const IconPanelLeftOutlineRegular = productIcon('panel-left-outline', 'regular')

/** Medium theme slot for the panel-left-outline glyph. */
export const IconPanelLeftOutlineMedium = productIcon('panel-left-outline', 'medium')

/** Regular theme slot for the ellipsis-outline glyph. */
export const IconEllipsisOutlineRegular = productIcon('ellipsis-outline', 'regular')

/** Medium theme slot for the ellipsis-outline glyph. */
export const IconEllipsisOutlineMedium = productIcon('ellipsis-outline', 'medium')

/** Regular theme slot for the plus-outline glyph. */
export const IconPlusOutlineRegular = productIcon('plus-outline', 'regular')

/** Medium theme slot for the plus-outline glyph. */
export const IconPlusOutlineMedium = productIcon('plus-outline', 'medium')

/** Regular theme slot for the check-outline glyph. */
export const IconCheckOutlineRegular = productIcon('check-outline', 'regular')

/** Medium theme slot for the check-outline glyph. */
export const IconCheckOutlineMedium = productIcon('check-outline', 'medium')

/** Regular theme slot for the mail-unread-outline glyph. */
export const IconMailUnreadOutlineRegular = productIcon('mail-unread-outline', 'regular')

/** Medium theme slot for the mail-unread-outline glyph. */
export const IconMailUnreadOutlineMedium = productIcon('mail-unread-outline', 'medium')

/** Regular theme slot for the mail-read-outline glyph. */
export const IconMailReadOutlineRegular = productIcon('mail-read-outline', 'regular')

/** Medium theme slot for the mail-read-outline glyph. */
export const IconMailReadOutlineMedium = productIcon('mail-read-outline', 'medium')

/** Regular theme slot for the branch-outline glyph. */
export const IconBranchOutlineRegular = productIcon('branch-outline', 'regular')

/** Medium theme slot for the branch-outline glyph. */
export const IconBranchOutlineMedium = productIcon('branch-outline', 'medium')

/** Regular theme slot for the chevron-down-outline glyph. */
export const IconChevronDownOutlineRegular = productIcon('chevron-down-outline', 'regular')

/** Medium theme slot for the chevron-down-outline glyph. */
export const IconChevronDownOutlineMedium = productIcon('chevron-down-outline', 'medium')

/** Regular theme slot for the chevron-left-outline glyph. */
export const IconChevronLeftOutlineRegular = productIcon('chevron-left-outline', 'regular')

/** Medium theme slot for the chevron-left-outline glyph. */
export const IconChevronLeftOutlineMedium = productIcon('chevron-left-outline', 'medium')

/** Regular theme slot for the chevron-right-outline glyph. */
export const IconChevronRightOutlineRegular = productIcon('chevron-right-outline', 'regular')

/** Medium theme slot for the chevron-right-outline glyph. */
export const IconChevronRightOutlineMedium = productIcon('chevron-right-outline', 'medium')

/** Regular theme slot for the triangle-right-fill glyph. */
export const IconTriangleRightFillRegular = productIcon('triangle-right-fill', 'regular')

/** Medium theme slot for the triangle-right-fill glyph. */
export const IconTriangleRightFillMedium = productIcon('triangle-right-fill', 'medium')

/** Regular theme slot for the chevron-up-outline glyph. */
export const IconChevronUpOutlineRegular = productIcon('chevron-up-outline', 'regular')

/** Medium theme slot for the chevron-up-outline glyph. */
export const IconChevronUpOutlineMedium = productIcon('chevron-up-outline', 'medium')

/** Regular theme slot for the close-outline glyph. */
export const IconCloseOutlineRegular = productIcon('close-outline', 'regular')

/** Medium theme slot for the close-outline glyph. */
export const IconCloseOutlineMedium = productIcon('close-outline', 'medium')

/** Regular theme slot for the close-fill glyph. */
export const IconCloseFillRegular = productIcon('close-fill', 'regular')

/** Medium theme slot for the close-fill glyph. */
export const IconCloseFillMedium = productIcon('close-fill', 'medium')

/** Regular theme slot for the close-circle-fill glyph. */
export const IconCloseCircleFillRegular = productIcon('close-circle-fill', 'regular')

/** Medium theme slot for the close-circle-fill glyph. */
export const IconCloseCircleFillMedium = productIcon('close-circle-fill', 'medium')

/** Regular theme slot for the copy-outline glyph. */
export const IconCopyOutlineRegular = productIcon('copy-outline', 'regular')

/** Medium theme slot for the copy-outline glyph. */
export const IconCopyOutlineMedium = productIcon('copy-outline', 'medium')

/** Regular theme slot for the refresh-outline glyph. */
export const IconRefreshOutlineRegular = productIcon('refresh-outline', 'regular')

/** Medium theme slot for the refresh-outline glyph. */
export const IconRefreshOutlineMedium = productIcon('refresh-outline', 'medium')

/** Regular theme slot for the like-outline glyph. */
export const IconLikeOutlineRegular = productIcon('like-outline', 'regular')

/** Medium theme slot for the like-outline glyph. */
export const IconLikeOutlineMedium = productIcon('like-outline', 'medium')

/** Regular theme slot for the like-fill glyph. */
export const IconLikeFillRegular = productIcon('like-fill', 'regular')

/** Medium theme slot for the like-fill glyph. */
export const IconLikeFillMedium = productIcon('like-fill', 'medium')

/** Regular theme slot for the dislike-outline glyph. */
export const IconDislikeOutlineRegular = productIcon('dislike-outline', 'regular')

/** Medium theme slot for the dislike-outline glyph. */
export const IconDislikeOutlineMedium = productIcon('dislike-outline', 'medium')

/** Regular theme slot for the dislike-fill glyph. */
export const IconDislikeFillRegular = productIcon('dislike-fill', 'regular')

/** Medium theme slot for the dislike-fill glyph. */
export const IconDislikeFillMedium = productIcon('dislike-fill', 'medium')

/** Regular theme slot for the share-outline glyph. */
export const IconShareOutlineRegular = productIcon('share-outline', 'regular')

/** Medium theme slot for the share-outline glyph. */
export const IconShareOutlineMedium = productIcon('share-outline', 'medium')

/** Regular theme slot for the deliver-doc glyph. */
export const IconDeliverDocRegular = productIcon('deliver-doc', 'regular')

/** Medium theme slot for the deliver-doc glyph. */
export const IconDeliverDocMedium = productIcon('deliver-doc', 'medium')

/** Regular theme slot for the edit-outline glyph. */
export const IconEditOutlineRegular = productIcon('edit-outline', 'regular')

/** Medium theme slot for the edit-outline glyph. */
export const IconEditOutlineMedium = productIcon('edit-outline', 'medium')

/** Regular theme slot for the think-outline glyph. */
export const IconThinkOutlineRegular = productIcon('think-outline', 'regular')

/** Medium theme slot for the think-outline glyph. */
export const IconThinkOutlineMedium = productIcon('think-outline', 'medium')

/** Regular theme slot for the agent-preset-outline glyph. */
export const IconAgentPresetOutlineRegular = productIcon('agent-preset-outline', 'regular')

/** Medium theme slot for the agent-preset-outline glyph. */
export const IconAgentPresetOutlineMedium = productIcon('agent-preset-outline', 'medium')

/** Regular theme slot for the hub-outline glyph. */
export const IconHubOutlineRegular = productIcon('hub-outline', 'regular')

/** Medium theme slot for the hub-outline glyph. */
export const IconHubOutlineMedium = productIcon('hub-outline', 'medium')

/** Regular theme slot for the browse-outline glyph. */
export const IconBrowseOutlineRegular = productIcon('browse-outline', 'regular')

/** Medium theme slot for the browse-outline glyph. */
export const IconBrowseOutlineMedium = productIcon('browse-outline', 'medium')

/** Regular theme slot for the context-injection-outline glyph. */
export const IconContextInjectionOutlineRegular = productIcon('context-injection-outline', 'regular')

/** Medium theme slot for the context-injection-outline glyph. */
export const IconContextInjectionOutlineMedium = productIcon('context-injection-outline', 'medium')

/** Regular theme slot for the link-outline glyph. */
export const IconLinkOutlineRegular = productIcon('link-outline', 'regular')

/** Medium theme slot for the link-outline glyph. */
export const IconLinkOutlineMedium = productIcon('link-outline', 'medium')

/** Regular theme slot for the right-up-outline glyph. */
export const IconRightUpOutlineRegular = productIcon('right-up-outline', 'regular')

/** Medium theme slot for the right-up-outline glyph. */
export const IconRightUpOutlineMedium = productIcon('right-up-outline', 'medium')

/** Regular theme slot for the enhance-outline glyph. */
export const IconEnhanceOutlineRegular = productIcon('enhance-outline', 'regular')

/** Medium theme slot for the enhance-outline glyph. */
export const IconEnhanceOutlineMedium = productIcon('enhance-outline', 'medium')

/** Regular theme slot for the trash-outline glyph. */
export const IconTrashOutlineRegular = productIcon('trash-outline', 'regular')

/** Medium theme slot for the trash-outline glyph. */
export const IconTrashOutlineMedium = productIcon('trash-outline', 'medium')

/** Regular theme slot for the warning-outline glyph. */
export const IconWarningOutlineRegular = productIcon('warning-outline', 'regular')

/** Medium theme slot for the warning-outline glyph. */
export const IconWarningOutlineMedium = productIcon('warning-outline', 'medium')

/** Regular theme slot for the check-circle-fill glyph. */
export const IconCheckCircleFillRegular = productIcon('check-circle-fill', 'regular')

/** Medium theme slot for the check-circle-fill glyph. */
export const IconCheckCircleFillMedium = productIcon('check-circle-fill', 'medium')

/** Regular theme slot for the warning-triangle-outline glyph. */
export const IconWarningTriangleOutlineRegular = productIcon('warning-triangle-outline', 'regular')

/** Medium theme slot for the warning-triangle-outline glyph. */
export const IconWarningTriangleOutlineMedium = productIcon('warning-triangle-outline', 'medium')

/** Regular theme slot for the user-outline glyph. */
export const IconUserOutlineRegular = productIcon('user-outline', 'regular')

/** Medium theme slot for the user-outline glyph. */
export const IconUserOutlineMedium = productIcon('user-outline', 'medium')

/** Regular theme slot for the users-outline glyph. */
export const IconUsersOutlineRegular = productIcon('users-outline', 'regular')

/** Medium theme slot for the users-outline glyph. */
export const IconUsersOutlineMedium = productIcon('users-outline', 'medium')

/** Regular theme slot for the paper-plane-outline glyph. */
export const IconPaperPlaneOutlineRegular = productIcon('paper-plane-outline', 'regular')

/** Medium theme slot for the paper-plane-outline glyph. */
export const IconPaperPlaneOutlineMedium = productIcon('paper-plane-outline', 'medium')

/** Regular theme slot for the stop-fill glyph. */
export const IconStopFillRegular = productIcon('stop-fill', 'regular')

/** Medium theme slot for the stop-fill glyph. */
export const IconStopFillMedium = productIcon('stop-fill', 'medium')

/** Regular theme slot for the paperclip-outline glyph. */
export const IconPaperclipOutlineRegular = productIcon('paperclip-outline', 'regular')

/** Medium theme slot for the paperclip-outline glyph. */
export const IconPaperclipOutlineMedium = productIcon('paperclip-outline', 'medium')

/** Regular theme slot for the loading-outline glyph. */
export const IconLoadingOutlineRegular = productIcon('loading-outline', 'regular')

/** Medium theme slot for the loading-outline glyph. */
export const IconLoadingOutlineMedium = productIcon('loading-outline', 'medium')

/** Regular theme slot for the download-outline glyph. */
export const IconDownloadOutlineRegular = productIcon('download-outline', 'regular')

/** Medium theme slot for the download-outline glyph. */
export const IconDownloadOutlineMedium = productIcon('download-outline', 'medium')

/** Regular theme slot for the upload-outline glyph. */
export const IconUploadOutlineRegular = productIcon('upload-outline', 'regular')

/** Medium theme slot for the upload-outline glyph. */
export const IconUploadOutlineMedium = productIcon('upload-outline', 'medium')

/** Regular theme slot for the play-outline glyph. */
export const IconPlayOutlineRegular = productIcon('play-outline', 'regular')

/** Medium theme slot for the play-outline glyph. */
export const IconPlayOutlineMedium = productIcon('play-outline', 'medium')

/** Regular theme slot for the pause-outline glyph. */
export const IconPauseOutlineRegular = productIcon('pause-outline', 'regular')

/** Medium theme slot for the pause-outline glyph. */
export const IconPauseOutlineMedium = productIcon('pause-outline', 'medium')

/** Regular theme slot for the speaker-outline glyph. */
export const IconSpeakerOutlineRegular = productIcon('speaker-outline', 'regular')

/** Medium theme slot for the speaker-outline glyph. */
export const IconSpeakerOutlineMedium = productIcon('speaker-outline', 'medium')

/** Regular theme slot for the fullscreen-outline glyph. */
export const IconFullscreenOutlineRegular = productIcon('fullscreen-outline', 'regular')

/** Medium theme slot for the fullscreen-outline glyph. */
export const IconFullscreenOutlineMedium = productIcon('fullscreen-outline', 'medium')

/** Regular theme slot for the code-outline glyph. */
export const IconCodeOutlineRegular = productIcon('code-outline', 'regular')

/** Medium theme slot for the code-outline glyph. */
export const IconCodeOutlineMedium = productIcon('code-outline', 'medium')

/** Regular theme slot for the cordis-plugin-outline glyph. */
export const IconCordisPluginOutlineRegular = productIcon('cordis-plugin-outline', 'regular')

/** Medium theme slot for the cordis-plugin-outline glyph. */
export const IconCordisPluginOutlineMedium = productIcon('cordis-plugin-outline', 'medium')

/** Regular theme slot for the api-outline glyph. */
export const IconApiOutlineRegular = productIcon('api-outline', 'regular')

/** Medium theme slot for the api-outline glyph. */
export const IconApiOutlineMedium = productIcon('api-outline', 'medium')

/** Regular theme slot for the personalization-outline glyph. */
export const IconPersonalizationOutlineRegular = productIcon('personalization-outline', 'regular')

/** Medium theme slot for the personalization-outline glyph. */
export const IconPersonalizationOutlineMedium = productIcon('personalization-outline', 'medium')

/** Regular theme slot for the project-add-outline glyph. */
export const IconProjectAddOutlineRegular = productIcon('project-add-outline', 'regular')

/** Medium theme slot for the project-add-outline glyph. */
export const IconProjectAddOutlineMedium = productIcon('project-add-outline', 'medium')

/** Regular theme slot for the folder-open-outline glyph. */
export const IconFolderOpenOutlineRegular = productIcon('folder-open-outline', 'regular')

/** Medium theme slot for the folder-open-outline glyph. */
export const IconFolderOpenOutlineMedium = productIcon('folder-open-outline', 'medium')

/** Regular theme slot for the folder-open glyph. */
export const IconFolderOpenRegular = productIcon('folder-open', 'regular')

/** Medium theme slot for the folder-open glyph. */
export const IconFolderOpenMedium = productIcon('folder-open', 'medium')

/** Regular theme slot for the folder-close glyph. */
export const IconFolderCloseRegular = productIcon('folder-close', 'regular')

/** Medium theme slot for the folder-close glyph. */
export const IconFolderCloseMedium = productIcon('folder-close', 'medium')

/** Regular theme slot for the tree-corner glyph. */
export const IconTreeCornerRegular = productIcon('tree-corner', 'regular')

/** Medium theme slot for the tree-corner glyph. */
export const IconTreeCornerMedium = productIcon('tree-corner', 'medium')

/** Regular theme slot for the light-outline glyph. */
export const IconLightOutlineRegular = productIcon('light-outline', 'regular')

/** Medium theme slot for the light-outline glyph. */
export const IconLightOutlineMedium = productIcon('light-outline', 'medium')

/** Regular theme slot for the dark-outline glyph. */
export const IconDarkOutlineRegular = productIcon('dark-outline', 'regular')

/** Medium theme slot for the dark-outline glyph. */
export const IconDarkOutlineMedium = productIcon('dark-outline', 'medium')

/** Regular theme slot for the followsystem-outline glyph. */
export const IconFollowsystemOutlineRegular = productIcon('followsystem-outline', 'regular')

/** Medium theme slot for the followsystem-outline glyph. */
export const IconFollowsystemOutlineMedium = productIcon('followsystem-outline', 'medium')

/** Regular theme slot for the data-outline glyph. */
export const IconDataOutlineRegular = productIcon('data-outline', 'regular')

/** Medium theme slot for the data-outline glyph. */
export const IconDataOutlineMedium = productIcon('data-outline', 'medium')

/** Regular theme slot for the database-outline glyph. */
export const IconDatabaseOutlineRegular = productIcon('database-outline', 'regular')

/** Medium theme slot for the database-outline glyph. */
export const IconDatabaseOutlineMedium = productIcon('database-outline', 'medium')

/** Regular theme slot for the clock-outline glyph. */
export const IconClockOutlineRegular = productIcon('clock-outline', 'regular')

/** Medium theme slot for the clock-outline glyph. */
export const IconClockOutlineMedium = productIcon('clock-outline', 'medium')

/** Regular theme slot for the gauge-outline glyph. */
export const IconGaugeOutlineRegular = productIcon('gauge-outline', 'regular')

/** Medium theme slot for the gauge-outline glyph. */
export const IconGaugeOutlineMedium = productIcon('gauge-outline', 'medium')

/** Regular theme slot for the send-outline glyph. */
export const IconSendOutlineRegular = productIcon('send-outline', 'regular')

/** Medium theme slot for the send-outline glyph. */
export const IconSendOutlineMedium = productIcon('send-outline', 'medium')

/** Regular theme slot for the queue-outline glyph. */
export const IconQueueOutlineRegular = productIcon('queue-outline', 'regular')

/** Medium theme slot for the queue-outline glyph. */
export const IconQueueOutlineMedium = productIcon('queue-outline', 'medium')

/** Regular theme slot for the checklist-outline glyph. */
export const IconChecklistOutlineRegular = productIcon('checklist-outline', 'regular')

/** Medium theme slot for the checklist-outline glyph. */
export const IconChecklistOutlineMedium = productIcon('checklist-outline', 'medium')

/** Regular theme slot for the list-pen-outline glyph. */
export const IconListPenOutlineRegular = productIcon('list-pen-outline', 'regular')

/** Medium theme slot for the list-pen-outline glyph. */
export const IconListPenOutlineMedium = productIcon('list-pen-outline', 'medium')

/** Regular theme slot for the files-diff-outline glyph. */
export const IconFilesDiffOutlineRegular = productIcon('files-diff-outline', 'regular')

/** Medium theme slot for the files-diff-outline glyph. */
export const IconFilesDiffOutlineMedium = productIcon('files-diff-outline', 'medium')

/** Regular theme slot for the goal-outline glyph. */
export const IconGoalOutlineRegular = productIcon('goal-outline', 'regular')

/** Medium theme slot for the goal-outline glyph. */
export const IconGoalOutlineMedium = productIcon('goal-outline', 'medium')

/** Regular theme slot for the sparkle glyph. */
export const IconSparkleRegular = productIcon('sparkle', 'regular')

/** Medium theme slot for the sparkle glyph. */
export const IconSparkleMedium = productIcon('sparkle', 'medium')

/** Regular theme slot for the inspect-outline glyph. */
export const IconInspectOutlineRegular = productIcon('inspect-outline', 'regular')

/** Medium theme slot for the inspect-outline glyph. */
export const IconInspectOutlineMedium = productIcon('inspect-outline', 'medium')

/** Regular theme slot for the skill-outline glyph. */
export const IconSkillOutlineRegular = productIcon('skill-outline', 'regular')

/** Medium theme slot for the skill-outline glyph. */
export const IconSkillOutlineMedium = productIcon('skill-outline', 'medium')

/** Regular theme slot for the question-outline glyph. */
export const IconQuestionOutlineRegular = productIcon('question-outline', 'regular')

/** Medium theme slot for the question-outline glyph. */
export const IconQuestionOutlineMedium = productIcon('question-outline', 'medium')

/** Regular theme slot for the info-outline glyph. */
export const IconInfoOutlineRegular = productIcon('info-outline', 'regular')

/** Medium theme slot for the info-outline glyph. */
export const IconInfoOutlineMedium = productIcon('info-outline', 'medium')

/** Regular theme slot for the plugin-pinwheel-outline glyph. */
export const IconPluginPinwheelOutlineRegular = productIcon('plugin-pinwheel-outline', 'regular')

/** Medium theme slot for the plugin-pinwheel-outline glyph. */
export const IconPluginPinwheelOutlineMedium = productIcon('plugin-pinwheel-outline', 'medium')

/** Regular theme slot for the alarm-clock-outline glyph. */
export const IconAlarmClockOutlineRegular = productIcon('alarm-clock-outline', 'regular')

/** Medium theme slot for the alarm-clock-outline glyph. */
export const IconAlarmClockOutlineMedium = productIcon('alarm-clock-outline', 'medium')

/** Regular theme slot for the archive-outline glyph. */
export const IconArchiveOutlineRegular = productIcon('archive-outline', 'regular')

/** Medium theme slot for the archive-outline glyph. */
export const IconArchiveOutlineMedium = productIcon('archive-outline', 'medium')

/** Regular theme slot for the wrap-lines-outline glyph. */
export const IconWrapLinesOutlineRegular = productIcon('wrap-lines-outline', 'regular')

/** Medium theme slot for the wrap-lines-outline glyph. */
export const IconWrapLinesOutlineMedium = productIcon('wrap-lines-outline', 'medium')

/** Regular theme slot for the nowrap-fill glyph. */
export const IconNowrapFillRegular = productIcon('nowrap-fill', 'regular')

/** Medium theme slot for the nowrap-fill glyph. */
export const IconNowrapFillMedium = productIcon('nowrap-fill', 'medium')

/** Regular theme slot for the wrap-fill glyph. */
export const IconWrapFillRegular = productIcon('wrap-fill', 'regular')

/** Medium theme slot for the wrap-fill glyph. */
export const IconWrapFillMedium = productIcon('wrap-fill', 'medium')

/** Regular theme slot for the compare-split-outline glyph. */
export const IconCompareSplitOutlineRegular = productIcon('compare-split-outline', 'regular')

/** Medium theme slot for the compare-split-outline glyph. */
export const IconCompareSplitOutlineMedium = productIcon('compare-split-outline', 'medium')

/** Regular theme slot for the plan-outline glyph. */
export const IconPlanOutlineRegular = productIcon('plan-outline', 'regular')

/** Medium theme slot for the plan-outline glyph. */
export const IconPlanOutlineMedium = productIcon('plan-outline', 'medium')

/** Regular theme slot for the compact-outline glyph. */
export const IconCompactOutlineRegular = productIcon('compact-outline', 'regular')

/** Medium theme slot for the compact-outline glyph. */
export const IconCompactOutlineMedium = productIcon('compact-outline', 'medium')

/** Regular theme slot for the shield-outline glyph. */
export const IconShieldOutlineRegular = productIcon('shield-outline', 'regular')

/** Medium theme slot for the shield-outline glyph. */
export const IconShieldOutlineMedium = productIcon('shield-outline', 'medium')

/** Regular theme slot for the check-circle-outline glyph. */
export const IconCheckCircleOutlineRegular = productIcon('check-circle-outline', 'regular')

/** Medium theme slot for the check-circle-outline glyph. */
export const IconCheckCircleOutlineMedium = productIcon('check-circle-outline', 'medium')

/** Regular theme slot for the unarchive-outline glyph. */
export const IconUnarchiveOutlineRegular = productIcon('unarchive-outline', 'regular')

/** Medium theme slot for the unarchive-outline glyph. */
export const IconUnarchiveOutlineMedium = productIcon('unarchive-outline', 'medium')

/** Regular theme slot for the pin-outline glyph. */
export const IconPinOutlineRegular = productIcon('pin-outline', 'regular')

/** Medium theme slot for the pin-outline glyph. */
export const IconPinOutlineMedium = productIcon('pin-outline', 'medium')

/** Regular theme slot for the pin-fill glyph. */
export const IconPinFillRegular = productIcon('pin-fill', 'regular')

/** Medium theme slot for the pin-fill glyph. */
export const IconPinFillMedium = productIcon('pin-fill', 'medium')

/** Regular theme slot for the flat-list-outline glyph. */
export const IconFlatListOutlineRegular = productIcon('flat-list-outline', 'regular')

/** Medium theme slot for the flat-list-outline glyph. */
export const IconFlatListOutlineMedium = productIcon('flat-list-outline', 'medium')

/** Regular theme slot for the workspace-tree-outline glyph. */
export const IconWorkspaceTreeOutlineRegular = productIcon('workspace-tree-outline', 'regular')

/** Medium theme slot for the workspace-tree-outline glyph. */
export const IconWorkspaceTreeOutlineMedium = productIcon('workspace-tree-outline', 'medium')

/** Regular theme slot for the chevrons-up-down-outline glyph. */
export const IconChevronsUpDownOutlineRegular = productIcon('chevrons-up-down-outline', 'regular')

/** Medium theme slot for the chevrons-up-down-outline glyph. */
export const IconChevronsUpDownOutlineMedium = productIcon('chevrons-up-down-outline', 'medium')

/** Regular theme slot for the drag-handle-outline glyph. */
export const IconDragHandleOutlineRegular = productIcon('drag-handle-outline', 'regular')

/** Medium theme slot for the drag-handle-outline glyph. */
export const IconDragHandleOutlineMedium = productIcon('drag-handle-outline', 'medium')

/** Regular theme slot for the drag-dots-fill glyph. */
export const IconDragDotsFillRegular = productIcon('drag-dots-fill', 'regular')

/** Medium theme slot for the drag-dots-fill glyph. */
export const IconDragDotsFillMedium = productIcon('drag-dots-fill', 'medium')

/** Regular theme slot for the archive-off-outline glyph. */
export const IconArchiveOffOutlineRegular = productIcon('archive-off-outline', 'regular')

/** Medium theme slot for the archive-off-outline glyph. */
export const IconArchiveOffOutlineMedium = productIcon('archive-off-outline', 'medium')

/** Regular theme slot for the archive-check-outline glyph. */
export const IconArchiveCheckOutlineRegular = productIcon('archive-check-outline', 'regular')

/** Medium theme slot for the archive-check-outline glyph. */
export const IconArchiveCheckOutlineMedium = productIcon('archive-check-outline', 'medium')

/** Regular theme slot for the sliders-two-outline glyph. */
export const IconSlidersTwoOutlineRegular = productIcon('sliders-two-outline', 'regular')

/** Medium theme slot for the sliders-two-outline glyph. */
export const IconSlidersTwoOutlineMedium = productIcon('sliders-two-outline', 'medium')

/** Regular theme slot for the microphone-outline glyph. */
export const IconMicrophoneOutlineRegular = productIcon('microphone-outline', 'regular')

/** Medium theme slot for the microphone-outline glyph. */
export const IconMicrophoneOutlineMedium = productIcon('microphone-outline', 'medium')

/** `compact` insets the tile group, for glyphs drawn at card size. */
type AppsAddIconProps = IconProps & { readonly compact?: boolean | undefined }

function appsAddIcon(weight: IconWeight): (props: AppsAddIconProps) => React.JSX.Element {
  const Wide = productIcon('apps-add-outline', weight)
  const Compact = productIcon('apps-add-compact-outline', weight)
  return ({ compact = false, ...props }: AppsAddIconProps) => (compact ? <Compact {...props} /> : <Wide {...props} />)
}

/** Regular theme slot for the apps-add-outline glyph. */
export const IconAppsAddOutlineRegular = appsAddIcon('regular')

/** Medium theme slot for the apps-add-outline glyph. */
export const IconAppsAddOutlineMedium = appsAddIcon('medium')

/** Regular theme slot for the save-outline glyph. */
export const IconSaveOutlineRegular = productIcon('save-outline', 'regular')

/** Medium theme slot for the save-outline glyph. */
export const IconSaveOutlineMedium = productIcon('save-outline', 'medium')

/** Regular theme slot for the wifi-outline glyph. */
export const IconWifiOutlineRegular = productIcon('wifi-outline', 'regular')

/** Medium theme slot for the wifi-outline glyph. */
export const IconWifiOutlineMedium = productIcon('wifi-outline', 'medium')

/** Regular theme slot for the wifi-off-outline glyph. */
export const IconWifiOffOutlineRegular = productIcon('wifi-off-outline', 'regular')

/** Medium theme slot for the wifi-off-outline glyph. */
export const IconWifiOffOutlineMedium = productIcon('wifi-off-outline', 'medium')

/** Regular theme slot for the remote-connection-outline glyph. */
export const IconRemoteConnectionOutlineRegular = productIcon('remote-connection-outline', 'regular')

/** Medium theme slot for the remote-connection-outline glyph. */
export const IconRemoteConnectionOutlineMedium = productIcon('remote-connection-outline', 'medium')
