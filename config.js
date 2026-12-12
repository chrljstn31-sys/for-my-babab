/**
 * ============================================================================
 *  HELLO KITTY ANNIVERSARY GIFT — EDITABLE CONFIGURATION
 * ============================================================================
 *  Edit everything you want to personalize below!
 *  - Replace [HER NICKNAME] and [MY NAME] with your real names.
 *  - Use ONLY relative paths inside assets/ (e.g. "assets/drawing.png"),
 *    never start with "/" (avoid "/assets/drawing.png") so GitHub Pages works.
 *  - Place your Hello Kitty images, drawing, music.mp3, and optional video
 *    inside the assets/ folder and make sure the filenames match below.
 */

// Hello Kitty SVG / image paths (swap any path here to replace the art later)
const KITTY = {
  face: "assets/kitty/kitty-face.svg",
  sticker: "assets/kitty/kitty-sticker.svg",
  heart: "assets/kitty/kitty-heart.svg",
  corner: "assets/kitty/kitty-corner.svg",
  bow: "assets/kitty/kitty-bow.svg",
  peek: "assets/kitty/kitty-peek.svg",
  wave: "assets/kitty/kitty-wave.svg",
  hug: "assets/kitty/kitty-hug.svg",
  sleep: "assets/kitty/kitty-sleep.svg",
  letter: "assets/kitty/kitty-letter.svg",
  mini: "assets/kitty/kitty-mini.svg",
  bowPink: "assets/kitty/kitty-bow-pink.svg",
  bowRed: "assets/kitty/kitty-bow-red.svg"
};

// Background music settings (drop your song in music/music.mp3)
const MUSIC = {
  file: "music/music.mp3",
  volume: 0.35,
  loop: true,
  // Optional: add more filenames like ["music/music.mp3", "music/song2.mp3"] to play one after another
  playlist: ["music/music.mp3"]
};

// Drawing & Speedpaint Video settings (drop your art in my-art/)
const DRAWING = {
  file: "my-art/drawing.png",
  alt: "A drawing made just for you"
};

const VIDEO = {
  file: "my-art/speedpaint.mp4",
  youtube: "",
  poster: ""
};

window.KITTY = KITTY;
window.MUSIC = MUSIC;
window.DRAWING = DRAWING;
window.VIDEO = VIDEO;

window.SITE_CONFIG = {
  // Tab title & optional custom favicon (leave "" to use KITTY.bow as the bow favicon)
  siteTitle: "For {herNickname} ♡ | December 12, 2026",
  faviconPath: "",

  // Names & Anniversary Date (used wherever {herNickname} or {myName} appears)
  herNickname: "My Baby Ken",
  myName: "Tin",
  anniversaryDate: "December 12, 2026",

  KITTY,
  MUSIC,
  DRAWING,
  VIDEO,

  // Opening Screen Text
  opening: {
    topText: "A little something for you, My Babab. ♡",
    bottomSimpleText: "You have a special letter! Click to open.",
    ribbonHint: "Untie the ribbon ♡ (drag or tap)",
    flapHint: "Open the envelope ♡ (drag up or tap)",
    pullHint: "Pull the top paper out ♡ (drag up or tap)",
    doneHint: "All 5 surprises opened! ♡",
    fallbackNextText: "Next ♡"
  },

  // The 5 Gift Items (in order)
  items: {
    // 1. Small Note
    note: {
      keepsakeTitle: "Tiny Note",
      paperTabLabel: "Note",
      headline: "Open me slowly, baby ♡",
      body: "I put a few little pieces of my heart inside this envelope for our December 12th. Take your time opening each one, {herNickname}—there's no rush at all.",
      footerHint: "Made with so much love by {myName}"
    },

    // 2. Love Letter (3 panels for folded-in-thirds reveal)
    letter: {
      keepsakeTitle: "Love Letter",
      paperTabLabel: "Letter",
      dateLabel: "December 12, 2026 ❤️",
      greeting: `To my Baby Kendra,`,
      // Panel 1 (top fold): Greeting through "...even the things you might not notice about yourself."
      panel1: `Happy 12th, Babab kooooo! ❤️

Another month na naman tayo, baby! And I just want to remind you kung gaano ako ka-thankful na dumating ka sa buhay ko. I know na lagi naman nating sinasabi sa isa't isa kung gaano natin kamahal ang isa't isa, pero I still want to take this chance to tell you everything that I feel and appreciate about you.

Alam mo, minsan napapaisip pa rin ako about that day, July 12, around 5 PM, when we first confessed our feelings for each other. Parang ang simple lang ng moment na yun, pero look at us now HAHAHAHA. Who would've thought na yung taong tinatawag ko lang na *Ate Ken* noon, magiging baby ko na ngayon? Yung dating ate ko lang, ngayon siya na yung gusto kong makasama habang buhay. ANG LAYO NA NG NARATING NATIN HAHAHAHA.

And honestly, hindi ko talaga akalain na yung taong makakaduo ko lang sa Valorant, kalaro sa Left 4 Dead, kasama manood ng Marvel series, at ka-late night talk almost every night or kahit anong oras na available tayo, would eventually become the person na mamahalin ko nang ganito kalalim.

Like, imagine mo yun, baby. Nagsimula lang tayo sa games, random conversations, tawanan, and spending time together. Tapos ngayon, ikaw na yung taong hinahanap-hanap ko araw-araw. Ikaw yung gusto kong kausap kapag may ikukwento ako, kapag may nangyari sa araw ko, kapag masaya ako, kapag malungkot ako, or kahit wala lang talaga akong masabi. Kahit simpleng presence mo lang, I'm already happy. I guess that's one of the things I love about us. Kahit minsan wala tayong masyadong mapag-usapan, I still enjoy having you around.

Baby, I also want to thank you for everything. For all the love, care, patience, and effort na binibigay mo sa akin and sa relationship natin. I know hindi naman laging madali magbigay ng time and effort, especially kapag marami kang ginagawa or pagod ka na sa work and sa mga responsibilities mo. Pero despite all of that, you still try your best to make time for us, and I really appreciate that. I hope you know na hindi ko tine-take for granted lahat ng ginagawa mo. Even the smallest things mean so much to me.

And bab, I'm genuinely proud of you. You're such a strong and independent woman. You're hardworking, funny, and someone who keeps going kahit minsan ang dami mo nang iniisip and pinagdadaanan. I admire you for that. I know there are days na pagod ka, stressed, or hindi okay yung mood mo, pero you still try your best to get through the day. I hope you give yourself credit for that because you deserve it.

And can we talk about how pretty you are??? HAHAHAHA. Baby, I swear, I really love everything about your face. Your cute eyes, your cute little nose, your morena looks, and that little mole sa face mo. Ewan ko ba, but those little details make you even more beautiful in my eyes. I don't know if you see yourself the way I see you, pero I hope you do someday. Kasi for me, you're already so beautiful. Hindi mo kailangan baguhin yung sarili mo just to be more beautiful. You're already my pretty babab, and I wouldn't have it any other way. I love every little detail about you, even the things you might not notice about yourself.`,
      // Panel 2 (middle fold): From "Of course, I know..." through "...'Finally, nandito na tayo.' HAHAHAHA."
      panel2: `Of course, I know hindi naman puro happy moments yung relationship natin. We've had our fair share of arguments, misunderstandings, tampuhan, disagreements, and pagkukulang sa isa't isa. May mga times din na nasasaktan natin yung isa't isa, may mga disappointments, and there were even moments na muntik na tayong sumuko and naisip na baka hindi na natin kayang ituloy.

I won't pretend na naging madali lahat, because we both know na hindi naman talaga. May mga araw na okay tayo, may mga araw na hindi tayo nagkakaintindihan. But baby, look at us. We're still here. Despite all those things, we're still together, still loving each other, and still trying.

And I'm really thankful for that.

Hindi ko sinasabi na kailangan nating tiisin lahat or na dapat lagi na lang nating kalimutan kapag may problema. What I want is for us to learn from those moments. Sana kapag may hindi tayo pagkakaintindihan, we try to understand each other. Kapag may pagkukulang, let's talk about it. Kapag may nasaktan, let's acknowledge it and make things right.

I want us to be more patient with each other, baby. Let's not let pride get in the way. Hindi naman kailangan laging may manalo or may matalo sa arguments natin. We're partners, remember? Dapat tayo yung magkakampi, hindi magkalaban. I want us to fix things together, not make each other feel like we're fighting alone.

And please, bab, let's not easily lose hope kapag may difficult days tayo. I know there will still be times na hindi tayo magkakaintindihan, but I hope we always remember why we started and why we chose each other in the first place. Let's hold on, understand each other, and keep choosing this relationship. One step at a time lang tayo, okiiii? We don't need to figure everything out in one day. Ang importante, pareho tayong willing mag-grow and mag-effort para sa isa't isa.

Also, baby, about this December... alam mo naman kung gaano ako ka-excited na finally magkita na tayo. I was really looking forward to flying to Dumaguete, finally seeing you in person, hugging you, holding your hand, and doing all those things na matagal na nating pinag-uusapan. Sobrang dami kong nai-imagine na gagawin natin together, and honestly, ang saya isipin na finally mangyayari na siya.

Pero ayun nga, because of my current condition, hindi ako nakalipad and hindi natuloy yung plano natin. I'm really sad na hindi natin nakuha yung chance na yun this December. I wish things were different, and I wish I could be there with you right now. Gusto ko na rin talagang maranasan yung feeling na hindi na kailangan mag-FaceTime just to see your face, hindi na kailangan maghintay ng call para lang marinig yung voice ng isa't isa, and hindi na kailangan mag-goodnight through a screen.

But baby, kahit hindi natuloy this time, I hope you know na hindi naman nawawala yung excitement ko na makita ka. I still look forward to that day. Naniniwala pa rin ako na someday, finally magkikita rin tayo, and all these waiting and planning will be worth it.

And kapag dumating na yung time na yun, TARA BAB, NEXT TIME WALA NANG PLANS-PLANS, GAWIN NA NATIN AGAD HAHAHAHAHA. Gusto ko na talagang may actual memories na tayo together. Yung tipong pwede na kitang yakapin whenever I want, hawakan yung kamay mo, kulitin ka in person, and spend time with you without worrying about the distance.

I can't wait for that day, my baby. And I hope when it finally happens, we get to look back at everything we've been through and say, "Finally, nandito na tayo." HAHAHAHA.`,
      // Panel 3 (bottom fold): From "For now..." through signature
      panel3: `For now, let's just keep supporting each other and doing our best. I know we both have our own responsibilities, goals, and things to work on. I want to see you succeed in everything you want to achieve, and I want to be there cheering for you along the way. I hope you also know that you can always count on me. You don't have to be okay all the time, baby. Kapag pagod ka, you can rest. Kapag may problema ka, you can tell me. Kapag gusto mo lang mag-rant or magkwento about your day, I'll gladly listen. You don't always have to handle everything by yourself.

I want to be your safe place, just as I want you to be mine. I want you to feel loved, appreciated, and understood. And if there are times na hindi ko naipapakita nang maayos yung love ko, please tell me. I don't want to assume na everything is okay when it's not. I want to understand you better, know what makes you happy, know what hurts you, and learn how to love you in the way you need.

I know marami pa tayong pagdadaanan, and we still have a lot to learn about each other. But I want to experience those things with you. Gusto ko pa ng maraming 12th natin, more calls, more late-night talks, more games, more movies, more kulitan, more lambingan, and more memories na tayo lang yung makakaintindi.

I want to celebrate your achievements, comfort you on your bad days, listen to your random stories, laugh with you kahit minsan ang corny ng jokes mo WHAHAHHAHA, and annoy you whenever I get the chance HAHAHAHA. I want to be there during the good days and even during the days when everything feels heavy.

And baby, thank you for being you. Thank you for coming into my life and making ordinary days feel special. Thank you for being my gaming partner, my favorite person to talk to, my late-night companion, and my favorite girl.

Happy 12th ulit, my babab! ❤️

I hope we continue to grow together and become better for each other. I hope we never get tired of understanding one another, making efforts, and choosing to stay. Let's take care of what we have, baby. Let's not forget that we're both learning, and we won't always get everything right. But as long as we keep trying, communicating, and loving each other, I believe we can make this work.

I love you so much, bab. And I hope you never doubt how much you mean to me. Hindi man ako perfect, I promise na I want to keep improving and become someone who makes you feel loved and appreciated every single day.

I don't know exactly what the future has prepared for us, but one thing I know is that I want you to be part of it. I want more months with you, more years with you, and hopefully, a future where we don't have to count the days until we see each other again because we're finally together.

Always remember, it's you. It's always been you, and it's still you. Ikaw lang boiiiii!

I love you, my baby. More than words can explain. Thank you for being my *Ate Ken* turned into my babab. Amwamwamwamwaaaaaaa! ❤️`,
      closing: `Always yours,`,
      signature: `Your bab ❤️`
    },

    // 3. The Drawing (with slide-off paper sleeve — file path is set in DRAWING above)
    drawing: {
      keepsakeTitle: "My Drawing",
      paperTabLabel: "Drawing",
      sleeveTitle: "A Drawing Just For You ♡",
      sleeveActionText: "Slide sleeve off ♡",
      title: "A Little Piece of My Heart, Drawn Just for You ♡",
      caption: "I wanted to make something special for you, so I made this with you in mind. I hope you like it, baby. ♡",
      zoomHint: "Tap drawing to enlarge ♡",
      placeholderTitle: "Drawing Coming Right Here ♡",
      placeholderText: "Save your drawing as my-art/drawing.png (or change DRAWING.file in config.js)."
    },

    // 4. Video Postcard -> Speedpaint Video (source is set in VIDEO above)
    postcard: {
      keepsakeTitle: "Video Postcard",
      paperTabLabel: "Video Postcard",
      label: "Video Postcard",
      postmarkText: "DEC 12, 2026",
      playLine: "Press play, baby ♡",
      title: "Behind This Little Masterpiece 🎀",
      subtitle: "Here's a little video of how I made this drawing for you.",
      caption: "Every little detail was made with love. I hope you know how special you are to me.",
      comingSoonTitle: "Video coming soon ♡",
      comingSoonText: "I'm still wrapping up this behind-the-scenes surprise for you, {herNickname}. Check back soon! 🎀"
    },

    // 5. Heart-Shaped Final Card
    heartCard: {
      keepsakeTitle: "Heart Card",
      paperTabLabel: "♡ Card",
      paragraphs: [
        "Happy December 12, my Babab! ♡",
        "Thank you for being part of my life. No matter how far apart we are, I will always be happy to celebrate these little moments with you.",
        "Here's to another 12th, more memories, more laughter, more love, and many more months together.",
        "I love you, always. ❤️"
      ],
      hugButtonText: "One More Hug? ♡",
      hugResponseText: "Sending you the biggest virtual hug! I wish I could give you one in person. ♡"
    }
  }
};
