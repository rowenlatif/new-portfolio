---
title: Killing Your Darlings
subtitle: What a few weeks of exploring AI agent identities taught me about approachability and creative restraint
tags: design, ai, reflection
date: 2026-12-09
---

One of my favorite things about watching people play Minecraft is the extraordinary amount of care that goes into things that, to an outside observer, might seem entirely inconsequential. I particularly enjoy watching people bring their real-world creative disciplines into the game, and seeing how the limitations of a world made almost entirely of cubes influence their artistic decisions.

In [one of my favorite Let's Play series](https://youtu.be/87zQjj0Dh-M?si=b_bhBuTxpzjlGteB&t=878), a YouTuber with a background in photography and cinematography embarked on a project to build an art museum exhibiting photographs of other players' architectural creations. What I especially loved was his decision to deliberately compromise the fidelity of his photographs, experimenting with pixelation so that they would feel stylistically consistent with the paintings native to Minecraft. There was something interesting about watching someone exercise their expertise in photography to make a photograph look, by conventional photographic standards, worse.

Somewhere in the midst of this endeavor, he brought up a concept from his experience in cinematography that has since occupied a small but persistent corner of my mind: *killing your darlings.*

He described the unfortunate experience of capturing a beautiful shot, becoming particularly fond of it, and subsequently realizing that it has absolutely no business being in the final film. You could have executed the shot exactly as you envisioned it, and it could very well be your favorite piece of footage from the entire production; its inclusion might still come at the expense of the story you're trying to tell.

I found this especially interesting because, in many creative disciplines, we spend years refining our ability to recognize and produce good work, yet part of becoming better at our craft involves learning when to discard the very things we consider good.

Which brings me, somewhat unexpectedly, to a small dog in a beanie.

## A case of misplaced cuteness

Toward the end of my co-op at IBM, I began exploring the visual identity and interaction paradigm of AI agents within enterprise software. As part of my research, I spent some time looking at emerging products like Meta's Muse and OpenAI's Dots, both of which explore interesting ways of giving AI agents a sense of presence and individuality.

I was particularly drawn to the personification of these agents, and as someone with an affinity for branding, I got a little carried away with the prospect of developing a charming visual identity for them. There was something appealing about giving an otherwise intangible piece of technology a recognizable character, especially considering that these agents were intended to have a more persistent presence in a user's experience than a conventional chatbot.

Naturally, I wanted to make them cute.

Around this time, I also learned about an early mascot concept for [IBM Paver](https://paver.ibm.com/), an AI-native infrastructure operator. Please take a moment to appreciate the darling in question:

![Look at those eyes. Have we no mercy?](/images/blog/paver-mxh30m57.webp)

Unfortunately for those of us with an appreciation for small, fluffy creatures in knitwear, he did not survive the chopping block.

I was beginning to understand why when, during an informal conversation with my manager about my own explorations, he raised a concern about whether the anthropomorphic direction I was pursuing might be a little too cute for the context in which we were designing.

It was a perfectly reasonable observation (and one that I probably should have arrived at myself a little earlier). I had spent a considerable amount of time studying what made these other products visually engaging, but in retrospect, much of my enthusiasm for the direction stemmed from how much I enjoyed interacting with them myself.

## Who am I designing for, really?

One of the more interesting challenges of working on IBM Maximo was designing for people whose professional lives looked almost nothing like my own. I could develop an appreciation for their workflows through research and conversations with people who understood the domain, but my intuition as a frequent consumer of beautifully branded technology could only take me so far.

Consider someone using a personal AI assistant to help plan their weekend, and someone relying on an AI agent to monitor the maintenance of industrial equipment. Both might appreciate an approachable experience, but I suspect their interpretations of approachability would be somewhat different.

For the latter, knowing exactly what an agent is doing and understanding when it requires their intervention might contribute far more to their sense of comfort than a friendly little face ever could.

This becomes particularly interesting when we consider the implications of anthropomorphism in agentic AI. By giving an agent a recognizable character and certain human-like qualities, we invite users to interpret its behavior through some of the same social conventions that inform their interactions with other people; what I'm less certain about is how easily that familiarity might translate into assumptions about the agent's competence, especially when the user has little else upon which to base their judgment of its abilities.

During my research, I came across [a paper presented at CHI 2026 by Li et al.](https://doi.org/10.1145/3772318.3793215) examining the relationship between anthropomorphism and explainability in AI delegation. Interestingly, the researchers found that introducing anthropomorphic elements to an explainable agent actually diminished trust in their online experiment, while a subsequent controlled eye-tracking study produced the opposite result. Their findings suggest that the extent to which users engage with and process an agent's explanations influences how they respond to its more human-like qualities.

I found this particularly relevant to my explorations because it complicates the notion of personality as an inherently beneficial addition to an AI experience. The character we develop for an agent cannot really be evaluated independently of the information we're presenting to the user or the circumstances under which they're delegating work to it.

I'd be interested to see, for instance, whether someone develops a different perception of an agent's personality after witnessing it make a mistake. An endearing animation might be well received when everything is functioning as expected, but how would that same visual language be interpreted when the agent has failed to complete an important task? Would its friendliness still be reassuring, or would it begin to feel incongruous with the situation?

These are considerations that become especially important as we move from designing conversational assistants to designing agents capable of performing work on someone's behalf. As designers, we're contributing to a user's perception of the technology's abilities through decisions that sometimes have very little to do with its actual functionality.

## Rethinking delight

I used to associate delight in digital products predominantly with the little moments that made me smile. I love a thoughtfully animated interaction, and I've spent an embarrassing amount of time inspecting microinteractions that most people probably wouldn't notice.

Working in enterprise software has broadened my understanding of what constitutes a delightful experience. For someone who has spent years manually keeping track of recurring maintenance issues, I imagine there is considerable delight in discovering that an agent has already identified a pattern they would otherwise have had to uncover themselves. The relief of having one less thing to worry about can be a much more meaningful emotional response than amusement.

That doesn't mean I think enterprise software should be devoid of personality; if anything, I'm interested in how much room there is to experiment with personality within the constraints of an enterprise environment.

I began reconsidering how some of the qualities I admired in consumer AI products could be expressed through a visual language more appropriate to IBM. I became interested in abstract motion and IBM's geometric design heritage, particularly in how movement could communicate something about the state of an agent. There was an opportunity to give these agents a recognizable presence while making that presence informative; an animation could have expressive qualities while simultaneously helping someone understand what was happening in the background.

In retrospect, I had conflated approachability with a particular aesthetic. Cuteness was one possible expression of the quality I wanted to achieve, and becoming less attached to it gave me considerably more room to explore what approachability might look like in this context.

## On taste and judgment

I've been thinking about the distinction between having good taste and exercising good design judgment, mostly because so much of my identity as a designer has been informed by the former.

My personal taste inevitably influences the references I gravitate toward and the ideas I find exciting enough to explore. I enjoy that aspect of the creative process, and I would hate to become so apprehensive about whether an idea is appropriate that I stop entertaining slightly ridiculous possibilities altogether.

At the same time, I've noticed that the more effort I invest in an idea, the more articulate I become in defending it. This is a somewhat inconvenient quality to possess as a designer, because it can be difficult to distinguish between having developed a genuinely compelling rationale for a decision and having spent enough time with the decision to develop a compelling rationale for it.

I think part of what made my manager's feedback particularly valuable was that it prompted me to reconsider the criteria by which I was evaluating my own work. I was paying a great deal of attention to how successfully I had executed the creative direction, when the more pertinent question was whether that direction was worth pursuing in the first place.

And perhaps this is where the cinematography analogy falls slightly short, because as product designers, we're also making decisions on behalf of people who have their own preferences and expectations of the things we create. A film can be an expression of its director's artistic sensibilities; the extent to which a piece of software should be an expression of its designer's personal taste is a little more complicated.

I still want my work to reflect my creative sensibilities, and I suspect I'll always derive a disproportionate amount of enjoyment from the visual details of a product. But I'm learning to appreciate an idea independently of my desire to see it realized, and to consider the time I've spent exploring a direction valuable even when the direction itself ultimately proves unsuitable.

Sometimes, the beautiful shot is better left out of the film.

I still think Paver is adorable, though.
