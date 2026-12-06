import edge_tts

edge_tts.Communicate(
    "Hello world",
    "en-US-AriaNeural"
).save_sync("hello.mp3")