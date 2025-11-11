import injectedUIStyles from '../injected-ui.css?inline';

export default function InjectedStyles() {
  return (
    <>
      <style type="text/css">{injectedUIStyles}</style>
    </>
  );
}
