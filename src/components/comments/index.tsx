import React, { useState } from 'react';

import DownloadIcon from '../../assets/icons/download-icon';
import GeneralInfo from './general-info';
import { CustomButton } from '..';
import FileInput from '../file-input';
import AttachFile from '../../assets/icons/attach-file';

const Index = ({
  handleDownload,
  allowCopy,
  isSubmitting,
  handleCopy,
  handleCreate,
}) => {
  const [text, setText] = useState('');

  const [files, setFiles] = useState([]);

  const onFileChangeHandler = async (e) => {
    try {
      setFiles((pre) => [...pre, ...e.acceptedFiles]);
    } catch (error) {
      console.error(error);
    }
  };
  const textChangeHandler = (e) => {
    setText(e.target.value);
  };

  const handleSubmit = async () => {
    await handleCreate({ comment: text, file: files });
  };
  return (
    <div className={'comment-main'}>
      <GeneralInfo />

      <textarea
        rows={10}
        placeholder="Write your Comment here"
        className={'area'}
        onChange={textChangeHandler}
        value={text}
      />
      <div>
        <div className={'comment-files'}>
          {files?.map((x) => {
            return <p className={'comment-textSm'}>{x.fileName}</p>;
          })}
        </div>

        <FileInput
          multiple
          onChangeHandler={onFileChangeHandler}
          accept={{
            'text/*': [
              '.pdf',
              '.doc',
              '.docx',
              '.xls',
              '.xlsx',
              '.ppt',
              '.pptx',
              '.txt',
              '.csv',
              '.md',
              '.rtf',
              '.txt',
            ],
            'images/*': ['.jpg', '.jpeg', '.png', '.gif', '.bmp'],
            'video/*': [
              '.mp4',
              '.mov',
              '.wmv',
              '.mkv',
              '.x-ms-wmv',
              '.x-matroska',
              '.quicktime',
            ],
            'compressed/*': ['.zip', '.rar'],
            'attachment/*': [],
          }}
        >
          <div className={'attachment'}>
            <AttachFile />
            <input
              type="text"
              className={'input-text'}
              placeholder="Attach file here"
            />
          </div>
        </FileInput>
        <div className={'separator'} />
      </div>

      <div className={'modalFooter'}>
        <div className={'downloadButton'} onClick={handleDownload}>
          <DownloadIcon />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {allowCopy && (
            <CustomButton
              text="Copy"
              handleClick={handleCopy}
              btnClass={'btnClass'}
            />
          )}

          <CustomButton
            text={'Create'}
            handleClick={handleSubmit}
            disabled={isSubmitting}
            isLoading={isSubmitting}
          />
        </div>
      </div>
    </div>
  );
};

export default Index;

export const convertBase64Image = (file) => {
  if (!file) return '';
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

export const fileCaseHandler = (type) => {
  switch (type) {
    case 'vnd.openxmlformats-officedocument.wordprocessingml.document':
      return 'docx';
    case 'vnd.openxmlformats-officedocument.presentationml.presentation':
      return 'pptx';
    case 'vnd.ms-powerpoint':
      return 'ppt';
    case 'vnd.openxmlformats-officedocument.spreadsheetml.sheet':
      return 'xlsx';
    case 'vnd.ms-excel':
      return 'xls';
    case 'plain':
      return 'txt';
    case 'x-zip-compressed':
      return 'zip';
    case 'x-matroska':
      return 'mkv';
    case 'x-ms-wmv':
      return 'wmv';
    case 'vnd.rar':
      return 'rar';
    default:
      return type;
  }
};
