# How this site and chatbot were built

I built this site myself as a static React app with Vite and Tailwind CSS, and there's no backend. Everything heavy is either pre-rendered or runs in your browser.

The chatbot answers only from a knowledge base I wrote about myself. A script splits it into short chunks. When you ask a question, the bot finds the chunks that match it best and answers from those. That keeps it accurate, and it costs nothing to host.
