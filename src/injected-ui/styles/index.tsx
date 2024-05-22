import reactToastifyStyles from 'react-toastify/dist/ReactToastify.css?inline';
import tuiImageEditorStyles from 'tui-image-editor/dist/tui-image-editor.css?inline';

import appStyles from '../app.scss?inline';
import extensionStyles from '../../assets/extension-main.css?inline';
import imageEditorStyles from '../../assets/image-editor.css?inline';

export default function InjectedStyles() {
  return (
    <>
      <style type="text/css">{appStyles}</style>
      <style type="text/css">{extensionStyles}</style>
      <style type="text/css">{tuiImageEditorStyles}</style>
      <style type="text/css">{imageEditorStyles}</style>
      <style type="text/css">{reactToastifyStyles}</style>
    </>
  );
}
