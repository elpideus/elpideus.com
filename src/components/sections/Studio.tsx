"use client";

/**
 * Studio: the reel first, because it answers the question, then the channel's numbers
 * as a sentence and the story behind them.
 *
 * The numbers are live when YouTube answers and quietly a little old when it does not.
 */

import { useCopy } from "@/components/language/LanguageProvider";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { ButtonLink } from "@/components/ui/primitives";
import { CHANNEL } from "@/lib/content/studio";
import { useChannelStats } from "@/lib/hooks/useChannelStats";

export function StudioSection() {
  const { channel, channelSentence } = useCopy();
  const { subscribers, views } = useChannelStats();
  return (
    <div className="@container">
      <div className="exposes space-y-8">
        <VideoPlayer videoId={CHANNEL.featuredVideo.id} title={CHANNEL.featuredVideo.title} />
        <p className="type-lead">{channelSentence(subscribers, views)}</p>
        <div className="space-y-4">
          {channel.body.map((paragraph, i) => (
            <p key={i} className="type-prose">
              {paragraph}
            </p>
          ))}
          <p className="type-prose">{channel.toolsSentence}</p>
        </div>
        <ButtonLink href={CHANNEL.href}>{channel.visit}</ButtonLink>
      </div>
    </div>
  );
}
