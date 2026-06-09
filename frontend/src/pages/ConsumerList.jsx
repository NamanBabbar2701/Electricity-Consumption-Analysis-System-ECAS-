import { Fragment, useCallback, useEffect, useState } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import toast from 'react-hot-toast'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import axiosInstance from '../api/axiosInstance.js'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
  meterNumber: '',
  connectionType: 'DOMESTIC',
  userId: '',
}

export default function ConsumerList() {
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await axiosInstance.get('/consumers', { params: { search } })
      setRows(data)
    } catch {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    const t = setTimeout(load, 300)
    return () => clearTimeout(t)
  }, [load])

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Valid email required'
    if (!form.phone.trim()) e.phone = 'Required'
    if (!form.address.trim()) e.address = 'Required'
    if (!form.meterNumber.trim()) e.meterNumber = 'Required'
    if (!['DOMESTIC', 'COMMERCIAL', 'INDUSTRIAL'].includes(form.connectionType)) e.connectionType = 'Invalid'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const openNew = () => {
    setEditingId(null)
    setForm(emptyForm)
    setErrors({})
    setOpen(true)
  }

  const openEdit = (c) => {
    setEditingId(c.id)
    setForm({
      name: c.name,
      email: c.email,
      phone: c.phone,
      address: c.address,
      meterNumber: c.meterNumber,
      connectionType: c.connectionType,
      userId: c.userId || '',
    })
    setErrors({})
    setOpen(true)
  }

  const save = async () => {
    if (!validate()) return
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        meterNumber: form.meterNumber.trim(),
        connectionType: form.connectionType,
        userId: form.userId.trim() || null,
      }
      if (editingId) {
        await axiosInstance.put(`/consumers/${editingId}`, payload)
        toast.success('Consumer updated')
      } else {
        await axiosInstance.post('/consumers', payload)
        toast.success('Consumer created')
      }
      setOpen(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed')
    }
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this consumer?')) return
    try {
      await axiosInstance.delete(`/consumers/${id}`)
      toast.success('Deleted')
      load()
    } catch {
      toast.error('Delete failed')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-navy">Consumers</h2>
          <p className="text-slate-600 text-sm mt-1">Manage customer accounts</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-electric text-navy font-semibold"
        >
          <Plus className="w-4 h-4" />
          Add consumer
        </button>
      </div>
      <input
        placeholder="Search name, email, meter…"
        className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-10 w-10 border-4 border-electric border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Meter</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{c.name}</td>
                  <td className="px-4 py-3">{c.email}</td>
                  <td className="px-4 py-3">{c.meterNumber}</td>
                  <td className="px-4 py-3">{c.connectionType}</td>
                  <td className="px-4 py-3 flex gap-2">
                    <button type="button" onClick={() => openEdit(c)} className="text-navy">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => remove(c.id)} className="text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Transition appear show={open} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setOpen(false)}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/40" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-200"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-150"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl border border-slate-200">
                  <Dialog.Title className="text-lg font-semibold text-navy">
                    {editingId ? 'Edit consumer' : 'New consumer'}
                  </Dialog.Title>
                  <div className="mt-4 space-y-3 max-h-[70vh] overflow-y-auto pr-1">
                    {['name', 'email', 'phone', 'address', 'meterNumber'].map((field) => (
                      <div key={field}>
                        <label className="text-xs font-medium text-slate-600 capitalize">{field}</label>
                        <input
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          value={form[field]}
                          onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                        />
                        {errors[field] ? <p className="text-xs text-red-600 mt-0.5">{errors[field]}</p> : null}
                      </div>
                    ))}
                    <div>
                      <label className="text-xs font-medium text-slate-600">Connection type</label>
                      <select
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-sm"
                        value={form.connectionType}
                        onChange={(e) => setForm((f) => ({ ...f, connectionType: e.target.value }))}
                      >
                        <option value="DOMESTIC">Domestic</option>
                        <option value="COMMERCIAL">Commercial</option>
                        <option value="INDUSTRIAL">Industrial</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-600">Linked user ID (optional)</label>
                      <input
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        value={form.userId}
                        onChange={(e) => setForm((f) => ({ ...f, userId: e.target.value }))}
                        placeholder="Mongo user _id"
                      />
                    </div>
                  </div>
                  <div className="mt-6 flex justify-end gap-2">
                    <button type="button" className="px-4 py-2 rounded-lg border border-slate-300" onClick={() => setOpen(false)}>
                      Cancel
                    </button>
                    <button type="button" className="px-4 py-2 rounded-lg bg-navy text-electric font-semibold" onClick={save}>
                      Save
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  )
}
