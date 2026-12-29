# Exact Initial Prompt

The following is the exact initial user prompt that established the product direction and implementation requirements:

> I want to create a fullstack application - "ktoja", that will showcase my abilities for my resume in AWS/Terraform/TypeScript and more. The idea is to create a let's say "social media bubble analyzer"/"digital identity explorer"/"Are we all living the same lives"?. An app that helps the users Discover who algorithms think they are.
>
> Problem Statement
>
> Modern recommendation systems shape what we consume, believe, and pay attention to. However, users have little visibility into how platforms perceive them or how their digital habits evolve over time.
>
> People often ask questions such as:
>
> Why am I seeing this content?
> What topics dominate my attention?
> And most importantly: How is it possible that so many things I see on social media, I align with? "Are we all living the same lives"?
>
> Product Vision
>
> Digital Identity Explorer is a personal analytics platform that helps users understand their digital lives by analyzing data from services such as:
>
> YouTube
> TikTok
> Instagram
> Spotify
> Reddit
> X (Twitter)
> Kindle
> ...
>
> The platform generates a dynamic representation of the user's algorithmic identity and reveals patterns that would otherwise remain hidden.
>
> Social media nowadays suggests different content based on what it knows about the user, for example it may suggest different content based on what it speculates the user thinks about a specific music album, it then watches their reaction to the given content and based on it, it forms an image of the user that will affect what it shows the same user later. For example liking/sharing a specific post probably suggests that the user approves of the message. Social media may even speculate more detailed information about the user. Even if it doesn't save this information anywhere plainly it may know based on the user's behavior that the user is currently mad about some specific action that their partner constantly does. It definitely feels like it knows about the users dreams, what the user would like to have/buy, where he would like to travel, what their hobbies are, what his opinions are about certain topics and so on.
>
> The problem is that social media API's most likely won't share a lot of information they gather about a user for free, so gathering information will be most likely this project's hardest problem. We will need to look for loopholes or maybe try to come up with our own conclusions about the user from a limited information we get. The important part is that I don't want this application to search for anything about users that aren't interested in participating, so this should help with getting the access/data. We may ask the user to give all possible permissions to their account. This is supposed to be a fun application for users who are interested in learning more about their social media bubble.
>
> A key feature of the app that I would like to sell in the future is creating a fun avatar (someday in the future maybe an animated, 3d avatar) based on "how social media see the user". Of course literally it's not possible (unless we looked at user's posted pictures but we don't want to do that), but just a fun visual representation of users interests. (maybe holding a football if they are interested in football, maybe playing the piano if all their tiktok shows is piano videos). As the MVP goes I would aim for something way simpler, like showcasing some stats about the users' interests from one external source in plain text.
>
> I want you to track down all concepts/decisions what we make about this app in a text file/collection of text files and use it as context for future requests in this project. Keep it simple/only important information and use as docs. Firstly interview me relentlessly about every aspect of this plan until we reach a shared understanding. Walk down each branch of the design tree, resolving dependencies between decisions one-by-one. For each question, provide your recommended answer.
>
> Ask the questions one at a time.
>
> If a question can be answered by exploring the codebase, explore the codebase instead.
>
> End the end of this process I would like to have a step by step plan of how to proceed with the implementation in a form of more technical - techstack included prompts that I will feed to other AI agents one by one and manual actions that I will need to take in hopes of one day publishing the app starting from setting up the repository to the MVP to extending it with more features

