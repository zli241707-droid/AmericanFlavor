import hashlib
import json
from pathlib import Path
import tempfile
import unittest

from sync_audio import sync


class AudioSyncTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.src = self.root/'Source/BuildTools/audio'
        self.src.mkdir(parents=True)
        self.dst = self.root/'target'
        self.dst.mkdir()
        specs = {}
        for cue in ('one','two'):
            data = b'OggS'+cue.encode()
            (self.src/(cue+'.ogg')).write_bytes(data)
            specs[cue] = {'sha256':hashlib.sha256(data).hexdigest()}
        (self.dst/'audio.json').write_text(json.dumps(specs))

    def test_missing_only(self):
        self.assertEqual(sync(self.root,self.dst),(2,2))
        self.assertEqual(sync(self.src,self.dst),(2,0))
        self.assertEqual(sync(None,self.dst),(2,0))

    def test_invalid_source_writes_nothing(self):
        (self.src/'two.ogg').write_bytes(b'OggSwrong')
        with self.assertRaisesRegex(ValueError,'mismatch'):
            sync(self.src,self.dst)
        self.assertFalse((self.dst/'one.ogg').exists())

    def test_preserve_conflict(self):
        file = self.dst/'one.ogg'
        file.write_bytes(b'local')
        with self.assertRaisesRegex(ValueError,'mismatch'):
            sync(self.src,self.dst)
        self.assertEqual(file.read_bytes(),b'local')
