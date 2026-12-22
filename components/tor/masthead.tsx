import s from "./masthead.module.css"

export function Masthead({ login = false }: { login?: boolean }) {
  return (
    <header className={s.hero} data-login={login || undefined}>
      <div className={s.art} aria-hidden="true">
        <span className={s.frame} />
      </div>
      <div className={s.copy}>
        {!login && (
          <div className={s.case}>
            <span>Досие</span> Лора Костова <i /> 15.10.2025
          </div>
        )}
        <h1 className={s.title}>
          <span>Hidden Wiki</span><i aria-hidden="true" />
        </h1>
        {!login && <p>Избери сайт, за да продължиш разследването.</p>}
      </div>
    </header>
  )
}
