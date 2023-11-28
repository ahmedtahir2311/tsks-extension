import { useEffect, useState } from 'react';
import { record } from 'rrweb';

function InjectedApp() {
  const [isRecordingModelOpen, setIsRecordingModelOpen] = useState(false);

  useEffect(() => {
    setIsRecordingModelOpen(true);
  }, []);

  return (
    <div className="crosscheck-root">
      {isRecordingModelOpen && (
        <div className="crosscheck-recording-model"> </div>
      )}
    </div>
  );
}

export default InjectedApp;
