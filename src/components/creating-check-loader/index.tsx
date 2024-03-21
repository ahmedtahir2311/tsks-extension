import style from '../../injected-ui/app.module.scss'
const CreatingCheckLoader = () => {
    return (
        <div className={style.loading_container}>
        <div className={style.spinner}></div>
        <div className={style.loaderText}>Creating Check...</div>
      </div>
    )
}
export default CreatingCheckLoader