import { Link } from "react-router-dom";

const modules = [
  "Appointment scheduling",
  "Medical record management",
  "Billing and payment tracking",
  "Report generation",
];

const points = [
  "Reduces patient waiting time",
  "Improves record accuracy",
  "Supports role-based access",
  "Keeps hospital data in one place",
];

const LandingPage = () => {
  return (
    <div className='min-h-screen bg-slate-50 text-slate-900'>
      <header className='mx-auto flex max-w-6xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8'>
        <div className='flex items-center gap-3'>
          <div className='flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-sm'>
            <span className='text-sm font-bold tracking-wide'>FMC</span>
          </div>
          <div>
            <p className='text-sm font-semibold text-slate-900'>OPMS</p>
            <p className='text-xs text-slate-500'>
              Federal Medical Centre, Keffi
            </p>
          </div>
        </div>

        <div className='flex items-center gap-3'>
          <Link
            to='/login'
            className='text-sm font-medium text-slate-600 hover:text-slate-900'>
            Sign in
          </Link>
          <Link to='/register' className='btn-primary'>
            Register
          </Link>
        </div>
      </header>

      <main className='mx-auto max-w-6xl px-4 pb-14 pt-8 sm:px-6 lg:px-8 lg:pb-20'>
        <section className='mx-auto max-w-4xl text-center'>
          <div className='mx-auto'>
            <span className='inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600'>
              Higher National Diploma Project
            </span>

            <h1 className='mt-5 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl'>
              Design and Implementation of an Online Patient Management System
            </h1>

            <p className='mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg'>
              A case study of Federal Medical Centre, Keffi. This system brings
              appointments, medical records, billing, and reports into one
              clean, role-based web application.
            </p>

            <div className='mt-8 flex flex-wrap justify-center gap-3'>
              <Link to='/register' className='btn-primary px-6 py-3'>
                Get started
              </Link>
              <Link to='/login' className='btn-secondary px-6 py-3'>
                Access portal
              </Link>
            </div>

            <div className='mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-2'>
              {points.map((point) => (
                <div
                  key={point}
                  className='flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm'>
                  <span className='flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600'>
                    ✓
                  </span>
                  <span className='text-sm text-slate-600'>{point}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className='mx-auto pt-12 grid max-w-5xl gap-4 md:grid-cols-4'>
          {[
            { label: "Objective", value: "Single integrated patient system" },
            { label: "Method", value: "SDLC waterfall model" },
            { label: "Stack", value: "React, Node, Express, MongoDB" },
            { label: "Benefit", value: "Better workflow and data accuracy" },
          ].map((item) => (
            <article
              key={item.label}
              className='rounded-3xl border border-slate-200 bg-white p-5 shadow-sm'>
              <p className='text-xs font-semibold uppercase tracking-[0.2em] text-slate-500'>
                {item.label}
              </p>
              <p className='mt-3 text-sm leading-6 text-slate-700'>
                {item.value}
              </p>
            </article>
          ))}
        </section>

        <section className='mx-auto mt-12 max-w-5xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm'>
          <div className='grid gap-6 lg:grid-cols-[1fr_0.9fr] lg:items-start'>
            <div>
              <p className='text-xs font-semibold uppercase tracking-[0.24em] text-brand-600'>
                Project details
              </p>
              <h2 className='mt-3 text-2xl font-semibold text-slate-900'>
                Student and system information
              </h2>
              <p className='mt-3 text-sm leading-7 text-slate-600'>
                This project was developed as part of the Higher National
                Diploma requirement and focuses on improving patient management
                at FMC Keffi.
              </p>
              <div className='mt-5 space-y-3 text-sm'>
                <div className='flex items-center justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3'>
                  <span className='text-slate-500'>Student</span>
                  <span className='font-medium text-slate-900'>
                    Yusuf Humaniyat Ozohu
                  </span>
                </div>
                <div className='flex items-center justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3'>
                  <span className='text-slate-500'>Reg. No.</span>
                  <span className='font-medium text-slate-900'>
                    FPN/S05/2024/2025/CS/SWD/0232
                  </span>
                </div>
                <div className='flex items-center justify-between gap-4 rounded-2xl bg-slate-50 px-4 py-3'>
                  <span className='text-slate-500'>Submission</span>
                  <span className='font-medium text-slate-900'>
                    March, 2025
                  </span>
                </div>
              </div>
            </div>

            <div className='rounded-2xl border border-brand-100 bg-brand-50 p-5'>
              <p className='text-sm font-semibold text-brand-700'>
                System modules
              </p>
              <div className='mt-3 flex flex-wrap gap-2'>
                {modules.map((module) => (
                  <span
                    key={module}
                    className='rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm'>
                    {module}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
