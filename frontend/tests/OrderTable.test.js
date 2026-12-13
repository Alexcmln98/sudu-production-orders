import { describe, test, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import OrderTable from '../src/components/OrderTable.vue'

// Fake data: one order in each kind of status
const orders = [
  { id: 1, productName: 'Steel Shaft',    quantity: 1200, status: 'Pending',     dueDate: '2026-12-20' },
  { id: 2, productName: 'PCB Controller', quantity: 50,   status: 'In Progress', dueDate: '2026-12-15' },
  { id: 3, productName: 'Gear Assembly',  quantity: 10,   status: 'Completed',   dueDate: '2026-12-01' },
]

// Helper: the button labels in one row, e.g. ['Pause', 'Hold', 'Complete']
const buttonLabels = (row) => row.findAll('button').map((b) => b.text())

describe('OrderTable', () => {

  test('shows one row per order, with formatted values', () => {
    const wrapper = mount(OrderTable, { props: { orders } })

    expect(wrapper.findAll('tbody tr')).toHaveLength(3)
    expect(wrapper.text()).toContain('PO-00001')
    expect(wrapper.text()).toContain('Steel Shaft')
    expect(wrapper.text()).toContain('1,200')
  })

  test('shows the right buttons for each status', () => {
    const rows = mount(OrderTable, { props: { orders } }).findAll('tbody tr')

    expect(buttonLabels(rows[0])).toEqual(['Start'])                       // Pending
    expect(buttonLabels(rows[1])).toEqual(['Pause', 'Hold', 'Complete'])   // In Progress
    expect(buttonLabels(rows[2])).toEqual([])                              // Completed
  })

  test('announces change-status when a button is clicked', async () => {
    const wrapper = mount(OrderTable, { props: { orders } })

    await wrapper.findAll('tbody tr')[0].find('button').trigger('click')   // click "Start"

    expect(wrapper.emitted('change-status')).toHaveLength(1)
    expect(wrapper.emitted('change-status')[0]).toEqual([orders[0], 'In Progress'])
  })

  test('disables the buttons of the order being updated', () => {
    const wrapper = mount(OrderTable, { props: { orders, updatingId: 2 } })
    const row2Buttons = wrapper.findAll('tbody tr')[1].findAll('button')

    for (const button of row2Buttons) {
      expect(button.attributes('disabled')).toBeDefined()
    }
  })

  test('shows a message when there are no orders', () => {
    const wrapper = mount(OrderTable, { props: { orders: [] } })
    expect(wrapper.text()).toContain('No orders yet.')
  })

})